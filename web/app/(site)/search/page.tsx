import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Search trips",
}

/**
 * P-02 search results — intentionally empty scaffold.
 *
 * Only the route exists so the P-01 home search form has a real destination.
 * The search summary, filters, timetable rows, states and API integration are
 * not implemented yet.
 */
export default function SearchPage() {
  return null
}
