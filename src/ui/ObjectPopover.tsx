import { useId, useRef, useState } from 'react'
import type { RefObject } from 'react'

type Props = {
  anchor: RefObject<HTMLDivElement | null>
  name: string
  kind: string
  color: string
  onView: () => void
  onMission: () => void
  locator?: boolean
  openMissionOnClick?: boolean
}

export default function ObjectPopover({ anchor, name, kind, color, onView, onMission, locator = false, openMissionOnClick = false }: Props) {
  const [open, setOpen] = useState(false)
  const id = useId()
  const trigger = useRef<HTMLButtonElement>(null)
  return (
    <div ref={anchor} className={'object-anchor' + (locator ? ' object-anchor--locator' : '')}
      style={{ color }} hidden
      onPointerEnter={event => { if (event.pointerType === 'mouse') setOpen(true) }}
      onPointerLeave={event => { if (!event.currentTarget.contains(document.activeElement)) setOpen(false) }}
      onFocus={() => setOpen(true)}
      onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false) }}
      onKeyDown={event => {
        if (event.key !== 'Escape' || !open) return
        event.stopPropagation()
        trigger.current?.focus()
        setOpen(false)
      }}>
      <button ref={trigger} className="object-trigger" aria-label={(openMissionOnClick ? 'Explore ' : 'View ') + name + ', ' + kind}
        aria-describedby={open ? id : undefined} onClick={() => { setOpen(false); (openMissionOnClick ? onMission : onView)() }}>
        <span className="object-dot" aria-hidden="true" />
        <span className="object-name">{name}</span>
      </button>
      <div id={id} className="object-popover" hidden={!open}>
        <strong>{name}</strong>
        <small>{kind}</small>
        <button className="quiet" onClick={() => { setOpen(false); onView() }}>View {name}</button>
        <button className="quiet" onClick={() => { setOpen(false); onMission() }}>Photos &amp; facts</button>
      </div>
    </div>
  )
}
