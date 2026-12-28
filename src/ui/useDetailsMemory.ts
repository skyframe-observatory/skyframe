import { useLayoutEffect, useRef } from 'react'
import type { RefObject } from 'react'

function summaryLabel(details: HTMLDetailsElement) {
  const summary = details.querySelector(':scope > summary')
  if (!summary) return ''
  const strong = summary.querySelector('strong')
  if (strong) return strong.textContent?.trim() ?? ''
  let text = ''
  for (const node of summary.childNodes) {
    if (node instanceof HTMLElement && node.tagName === 'SMALL') continue
    text += node.textContent ?? ''
  }
  return text.trim()
}

/** Remembers which dropdowns inside `root` the user opened or closed, for as long as the page stays loaded. */
export function useDetailsMemory(root: RefObject<HTMLElement | null>, keepOpened = false) {
  const memory = useRef(new Map<string, boolean>())
  const keep = useRef(keepOpened)
  keep.current = keepOpened

  useLayoutEffect(() => {
    const container = root.current
    if (!container) return
    const tracked = new WeakMap<HTMLDetailsElement, { key: string; initial: boolean; open: boolean }>()

    const sync = () => {
      const page = container.querySelector('h1')?.textContent?.trim() ?? ''
      const counts = new Map<string, number>()
      for (const details of container.querySelectorAll('details')) {
        if (details.closest('dialog')) continue
        const parent = details.parentElement?.closest('details')
        const prefix = parent ? tracked.get(parent)?.key ?? page : page
        const base = prefix + '\u0000' + summaryLabel(details)
        const index = counts.get(base) ?? 0
        counts.set(base, index + 1)
        const key = base + '#' + index
        const known = tracked.get(details)
        if (known?.key === key) continue
        const initial = known?.initial ?? details.open
        const remembered = memory.current.get(key)
        const open = remembered === undefined || (keep.current && details.open && !known) ? initial : remembered
        if (details.open !== open) details.open = open
        tracked.set(details, { key, initial, open })
      }
    }

    const onToggle = (event: Event) => {
      const details = event.target
      if (!(details instanceof HTMLDetailsElement)) return
      const known = tracked.get(details)
      if (!known || known.open === details.open) return
      known.open = details.open
      memory.current.set(known.key, details.open)
    }

    const observer = new MutationObserver(records => {
      for (const record of records) {
        const target = record.target instanceof Element ? record.target : record.target.parentElement
        if (target?.closest('h1, summary')) return sync()
        for (const node of record.addedNodes) {
          if (node instanceof Element && (node.matches('details, h1') || node.querySelector('details, h1'))) return sync()
        }
      }
    })

    sync()
    container.addEventListener('toggle', onToggle, true)
    observer.observe(container, { childList: true, subtree: true, characterData: true })
    return () => {
      observer.disconnect()
      container.removeEventListener('toggle', onToggle, true)
    }
  }, [root])
}
