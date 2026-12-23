import { useEffect, useLayoutEffect, useRef, useState } from 'react'

const storageKey = 'skyframe:tutorial-status'

export type TutorialStatus = 'done' | 'skipped'

export function tutorialStatus(): TutorialStatus | null {
  try {
    const saved = window.localStorage.getItem(storageKey)
    return saved === 'done' || saved === 'skipped' ? saved : null
  } catch {
    return null
  }
}

export function rememberTutorial(status: TutorialStatus) {
  try {
    window.localStorage.setItem(storageKey, status)
  } catch {
    // The choice still applies until the page is reloaded.
  }
}

const steps = [
  {
    id: 'move',
    target: '[data-tour="move"]',
    title: 'Move the view',
    body: 'Drag to look around and scroll to zoom. With the view focused, the arrow keys turn it and + or − zoom. This note says the same thing.',
  },
  {
    id: 'missions',
    target: '[data-tour="missions"], #missions-drawer:not([hidden])',
    title: 'Missions',
    body: 'This tab lists planets, moons, telescopes, and their photos. Facts and images for the current object open on this side of the screen.',
  },
  {
    id: 'upcoming',
    target: '[data-tour="upcoming"], #upcoming-drawer',
    title: 'Upcoming',
    body: 'This tab lists launches that have not happened yet. A launch name opens livestream or coverage when available. Missions and Upcoming share this side of the screen, so only one stays open, and the other tab is hidden until you close it.',
  },
  {
    id: 'search',
    target: '[data-tour="search"]',
    title: 'Search',
    body: 'Search finds a mission or image by name. The slash key opens it too.',
  },
  {
    id: 'help',
    target: '[data-tour="help"]',
    title: 'Help',
    body: 'Help has a searchable site guide, formulas, units, and abbreviations. You can restart this tutorial from Help in the present-time view.',
  },
  {
    id: 'now',
    target: '[data-tour="now"]',
    title: 'Now',
    body: 'Now returns the camera to Earth at the current time.',
  },
  {
    id: 'clock',
    target: '[data-tour="clock"]',
    title: 'The clock',
    body: 'This is the time in the scene. Click the zone name to switch between UTC and your local time.',
  },
  {
    id: 'readout',
    target: '[data-tour="readout"]',
    title: 'The banner numbers',
    body: 'These follow whatever you are looking at: range, size, or sky position. A label with a two-way arrow switches the range between Earth and the Sun.',
  },
  {
    id: 'label',
    target: '[data-tour="label"]',
    title: 'The view name',
    body: 'The name in the upper right is the current object. Click it to open that object’s page. The square beside it hides the label.',
  },
  {
    id: 'zoom',
    target: '[data-tour="zoom"]',
    title: 'Zoom and flashlight',
    body: 'Minus and plus zoom the view. Flashlight lights the night side of a planet or moon, except Earth. The F key does the same.',
  },
  {
    id: 'orbits',
    target: '[data-tour="orbits"]',
    title: 'Orbits',
    body: 'Open this to toggle orbits by category: Telescopes, Spacecraft, and Planets. Each orbit uses that object’s color. Main moon orbits appear automatically when you view a planet.',
  },
  {
    id: 'cameras',
    target: '[data-tour="cameras"]',
    title: 'Earth',
    body: 'This quick button returns the camera to Earth and opens its page.',
  },
  {
    id: 'menus',
    target: '[data-tour="menus"]',
    title: 'Go to and Overview',
    body: 'Go to jumps to a telescope, spacecraft, planet, dwarf planet, moon, or comet and asteroid. Overview has wider views, such as the whole solar system and Voyager paths.',
  },
] as const

type Rect = { top: number; left: number; width: number; height: number }

function targetRect(selector: string): Rect | null {
  const rects = [...document.querySelectorAll(selector)]
    .filter(element => getComputedStyle(element).visibility === 'visible')
    .map(element => element.getBoundingClientRect())
    .filter(rect => rect.width > 0 && rect.height > 0)
  if (!rects.length) return null
  const top = Math.min(...rects.map(rect => rect.top))
  const left = Math.min(...rects.map(rect => rect.left))
  const right = Math.max(...rects.map(rect => rect.right))
  const bottom = Math.max(...rects.map(rect => rect.bottom))
  return { top, left, width: right - left, height: bottom - top }
}

function placeCard(rect: Rect, card: HTMLElement) {
  const margin = 12
  const gap = 22
  const width = card.offsetWidth
  const height = card.offsetHeight
  const below = rect.top + rect.height + gap
  const above = rect.top - height - gap
  const fitsBelow = below + height <= window.innerHeight - margin
  const fitsAbove = above >= margin
  let top = fitsBelow ? below : fitsAbove ? above : margin
  let left = rect.left
  const coversTarget = top < rect.top + rect.height && top + height > rect.top
    && left < rect.left + rect.width && left + width > rect.left
  if ((!fitsBelow && !fitsAbove) || coversTarget) {
    const right = rect.left + rect.width + gap
    const leftOfTarget = rect.left - width - gap
    if (right + width <= window.innerWidth - margin) left = right
    else if (leftOfTarget >= margin) left = leftOfTarget
    top = Math.min(Math.max(margin, rect.top), window.innerHeight - height - margin)
  }
  left = Math.min(Math.max(margin, left), window.innerWidth - width - margin)
  top = Math.min(Math.max(margin, top), window.innerHeight - height - margin)
  return { top, left }
}

export default function Tutorial({ layoutToken, onStep, onClose }: {
  layoutToken: string
  onStep: (id: string) => void
  onClose: (status: TutorialStatus) => void
}) {
  const [index, setIndex] = useState(0)
  const [frame, setFrame] = useState<Rect | null>(null)
  const [cardPosition, setCardPosition] = useState({ top: 16, left: 16 })
  const card = useRef<HTMLDivElement>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const step = steps[index]
  const last = index === steps.length - 1

  useLayoutEffect(() => { onStep(step.id) }, [onStep, step.id])

  useLayoutEffect(() => {
    const node = card.current
    if (!node) return
    const measure = () => {
      const rect = targetRect(step.target)
      if (!rect) {
        setFrame(null)
        return
      }
      const pad = 6
      setFrame({
        top: rect.top - pad,
        left: rect.left - pad,
        width: rect.width + pad * 2,
        height: rect.height + pad * 2,
      })
      setCardPosition(placeCard(rect, node))
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(node)
    for (const element of document.querySelectorAll(`.topbar, .workspace, ${step.target}`)) observer.observe(element)
    window.addEventListener('resize', measure)
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', measure)
    }
  }, [step, layoutToken])

  useEffect(() => {
    heading.current?.focus({ preventScroll: true })
  }, [step])

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        event.stopPropagation()
        onClose('skipped')
      }
    }
    window.addEventListener('keydown', onKey, true)
    return () => window.removeEventListener('keydown', onKey, true)
  }, [onClose])

  return (
    <div className="tour" role="dialog" aria-modal="true" aria-labelledby="tour-title">
      {frame && <>
        <div className="tour-shade" style={{ top: 0, left: 0, right: 0, height: Math.max(0, frame.top) }} />
        <div className="tour-shade" style={{ top: frame.top, left: 0, width: Math.max(0, frame.left), height: frame.height }} />
        <div className="tour-shade" style={{ top: frame.top, left: frame.left + frame.width, right: 0, height: frame.height }} />
        <div className="tour-shade" style={{ top: frame.top + frame.height, left: 0, right: 0, bottom: 0 }} />
      </>}
      {frame && (
        <div className="tour-frame" style={frame}>
          <span className="tour-corner tour-corner-nw" />
          <span className="tour-corner tour-corner-ne" />
          <span className="tour-corner tour-corner-sw" />
          <span className="tour-corner tour-corner-se" />
        </div>
      )}
      <div ref={card} className="tour-card" style={cardPosition}>
        <p className="tour-kicker">Step {index + 1} of {steps.length}</p>
        <h2 id="tour-title" ref={heading} tabIndex={-1}>{step.title}</h2>
        <p>{step.body}</p>
        <div className="tour-actions">
          <button type="button" className="quiet" onClick={() => onClose('skipped')}>Skip</button>
          <div className="tour-nav">
            <button type="button" className="quiet" onClick={() => setIndex(value => value - 1)} disabled={index === 0}>Back</button>
            <button type="button" className="quiet tour-next" onClick={() => last ? onClose('done') : setIndex(value => value + 1)}>
              {last ? 'Done' : 'Next'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
