import flights from './ingenuity-flights.json'
import type { MarsSite } from '../../scene/bodies/marsSystem'

export type IngenuityFlight = (typeof flights.flights)[number]

export const ingenuityFlights = flights
export const ingenuityPath = flights.path.map(([lon, lat]) => [lon, lat] as MarsSite)
export const ingenuityFlightByNumber = Object.fromEntries(
  flights.flights.map(flight => [flight.flight, flight]),
) as Record<number, IngenuityFlight>

export function ingenuitySiteAt(index: number): MarsSite {
  const point = ingenuityPath[Math.max(0, Math.min(ingenuityPath.length - 1, index))]
  return point
}
