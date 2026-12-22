import { createContext, useContext } from 'react'
import { createPortal } from 'react-dom'
import type { ReactNode } from 'react'

/**
 * The strip beside the Missions toggle. Pages inside the Missions drawer render their "back" buttons
 * through `DrawerBack`, so navigation stays in one place at the top while the drawer scrolls.
 */
export const DrawerBackSlot = createContext<HTMLElement | null>(null)

export default function DrawerBack({ children }: { children: ReactNode }) {
  const slot = useContext(DrawerBackSlot)
  return slot ? createPortal(children, slot) : null
}
