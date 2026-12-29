import { createServerFn } from "@tanstack/react-start"

type Day = { date: string; level: number; count: number }
let cached: Day[] = []
let refreshAt = 0
let pending: Promise<Day[]> | undefined

async function calendar() {
  const response = await fetch("https://github.com/users/valentinvera/contributions", {
    headers: { "Accept-Language": "en", "User-Agent": "valentinvera.dev" },
    signal: AbortSignal.timeout(5000),
  })
  if (!response.ok) throw new Error(`GitHub returned ${response.status}`)
  const html = await response.text()
  // GitHub lists cells by weekday. Match each tooltip to its cell before sorting.
  const counts = new Map<string, number>()
  for (const [, id, value] of html.matchAll(
    /<tool-tip\b[^>]*\bfor="([^"]+)"[^>]*>\s*(No|[\d,]+) contributions? on /g,
  )) {
    counts.set(id, value === "No" ? 0 : Number(value.replace(/,/g, "")))
  }
  const days: Day[] = []
  for (const [cell] of html.matchAll(/<td\b[^>]*data-date="[^"]+"[^>]*>/g)) {
    const date = cell.match(/data-date="(\d{4}-\d{2}-\d{2})"/)?.[1]
    const count = counts.get(cell.match(/\bid="([^"]+)"/)?.[1] ?? "")
    const level = cell.match(/data-level="([0-4])"/)?.[1]
    if (!date || count === undefined || !level) throw new Error("Incomplete GitHub calendar")
    days.push({ date, count, level: Number(level) })
  }
  days.sort((a, b) => a.date.localeCompare(b.date))
  if (days.length < 365 || days.length > 378 || new Date(days[0].date).getUTCDay() !== 0) {
    throw new Error("Unexpected GitHub calendar range")
  }
  return days
}

export const getActivity = createServerFn({ method: "GET" }).handler(async () => {
  if (Date.now() < refreshAt) return cached
  pending ??= calendar()
    .then(days => {
      refreshAt = Date.now() + 3600000
      cached = days
      return days
    })
    .catch(error => {
      console.warn("GitHub activity unavailable", error)
      refreshAt = Date.now() + 60000
      return cached
    })
    .finally(() => {
      pending = undefined
    })
  return pending
})
