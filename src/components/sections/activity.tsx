import { ArrowUpRight } from "lucide-react"
import { type PointerEvent, useEffect, useState } from "react"
import { useLanguage } from "@/components/providers/language-provider"
import { NavBarData } from "@/data/navbar"
import { getActivity } from "@/functions/github"
import "./activity.css"

const profile = NavBarData.contact.social.GitHub.url
type Days = Awaited<ReturnType<typeof getActivity>>

export default function Activity() {
  const { language } = useLanguage()
  const es = language === "es"
  const [days, setDays] = useState<Days>()
  const [selected, select] = useState<number | null>(null)
  useEffect(() => {
    let active = true
    getActivity()
      .then(data => {
        if (active) setDays(data)
      })
      .catch(() => {
        if (active) setDays([])
      })
    return () => {
      active = false
    }
  }, [])

  const locale = es ? "es-AR" : "en-US"
  const title = es ? "Actividad en GitHub" : "GitHub activity"
  const month = new Intl.DateTimeFormat(locale, { month: "short", timeZone: "UTC" })
  const last = (days?.length ?? 0) - 1
  const weeks = days?.length ? Math.ceil(days.length / 7) : 53
  const index = selected ?? last
  const day = days?.[index]
  const total = days?.reduce((sum, d) => sum + d.count, 0) ?? 0
  function amount(n: number) {
    const singular = es ? "contribución" : "contribution"
    const plural = es ? "contribuciones" : "contributions"
    return n.toLocaleString(locale) + " " + (n === 1 ? singular : plural)
  }

  function inspect(event: PointerEvent<HTMLDivElement>) {
    if (!days) return
    const box = event.currentTarget.getBoundingClientRect()
    const column = Math.floor(((event.clientX - box.left) / box.width) * weeks)
    const row = Math.floor(((event.clientY - box.top) / box.height) * 7)
    const next = column * 7 + row
    if (column >= 0 && row >= 0 && row < 7) select(next <= last ? next : null)
  }

  const detail =
    day &&
    amount(day.count) +
      " · " +
      new Date(day.date).toLocaleDateString(locale, {
        day: "numeric",
        month: "short",
        year: "numeric",
        timeZone: "UTC",
      })
  return (
    <section className="activity">
      <div className="activity-heading">
        <h2>{title}</h2>
        <a href={profile} target="_blank" rel="noreferrer">
          @valentinvera <ArrowUpRight size={14} />
        </a>
      </div>
      {days?.length === 0 ? (
        <a href={profile} target="_blank" rel="noreferrer">
          {es ? "Ver contribuciones en GitHub" : "View contributions on GitHub"} ↗
        </a>
      ) : (
        <div className="calendar" aria-busy={!days}>
          <div className="months" aria-hidden="true">
            {days?.map(({ date }, i) => {
              if (!date.endsWith("-01") || i > last - 14) return null
              return (
                <span key={date} style={{ left: (Math.floor(i / 7) / weeks) * 100 + "%" }}>
                  {month.format(new Date(date)).slice(0, 3)}
                </span>
              )
            })}
          </div>
          <div
            className="days"
            role="slider"
            tabIndex={days ? 0 : -1}
            aria-label={title}
            aria-valuemin={0}
            aria-valuemax={Math.max(0, last)}
            aria-valuenow={Math.max(0, index)}
            aria-valuetext={detail}
            onFocus={() => select(i => i ?? last)}
            onBlur={() => select(null)}
            onPointerDown={inspect}
            onPointerMove={inspect}
            onPointerLeave={e => {
              if (e.pointerType === "mouse") select(null)
            }}
            onKeyDown={e => {
              const keys: Record<string, number> = {
                ArrowLeft: index - 7,
                ArrowRight: index + 7,
                ArrowUp: index - 1,
                ArrowDown: index + 1,
                Home: 0,
                End: last,
              }
              if (e.key === "Escape") {
                e.currentTarget.blur()
                return
              }
              if (!(e.key in keys)) return
              e.preventDefault()
              select(Math.min(last, Math.max(0, keys[e.key])))
            }}
            style={{ gridTemplateColumns: "repeat(" + weeks + ",1fr)" }}
          >
            {days?.map(({ level }, i) => (
              <span
                key={i}
                data-level={level}
                aria-hidden="true"
                className={selected === i ? "picked" : undefined}
              />
            ))}
          </div>
          <div className="calendar-caption">
            <span>{days ? (selected !== null ? detail : amount(total)) : " "}</span>
            <div className="scale" aria-hidden="true">
              <span>{es ? "Menos" : "Less"}</span>
              {[0, 1, 2, 3, 4].map(n => (
                <i key={n} data-level={n} />
              ))}
              <span>{es ? "Más" : "More"}</span>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
