import { useEffect, useRef } from "react"
import { useLanguage } from "./providers/language-provider"
import "./paper-flight.css"

export default function PaperFlight() {
  const svg = useRef<SVGSVGElement>(null)
  const { language } = useLanguage()
  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)")
    const target = document.querySelector<HTMLElement>(".landscape")
    const start = document.querySelector("#contact button[type=submit]")?.getBoundingClientRect()
    const layer = svg.current
    if (!layer || !target || !start || start.top > innerHeight || start.bottom < 0 || media.matches)
      return
    layer.removeAttribute("visibility")
    const plane = layer.querySelector("g")!
    const trail = layer.querySelector("polyline")!
    const scene = target.getBoundingClientRect()
    const base = scrollY
    const begin = performance.now()
    const fromX = start.left + start.width * 0.68,
      fromY = start.top + start.height / 2
    const toX = scene.left + scene.width * 0.59,
      toY = scene.top + base + scene.height * 0.75
    const spread = Math.min(innerWidth * 0.26, 220)
    let frame = 0,
      finished = false
    function point(t: number) {
      const f = t * t * (3 - 2 * t)
      const x =
        fromX + (toX - fromX) * f + spread * Math.sin(t * 2 * Math.PI) * Math.sin(Math.PI * t)
      const y = fromY + (toY - fromY) * f - 125 * Math.sin(Math.PI * t)
      return [x, y]
    }
    function stop() {
      cancelAnimationFrame(frame)
      layer?.setAttribute("visibility", "hidden")
      window.removeEventListener("wheel", stop)
      window.removeEventListener("touchstart", stop)
      window.removeEventListener("keydown", stop)
      window.removeEventListener("resize", stop)
      media.removeEventListener("change", stop)
    }
    function draw(now: number) {
      const t = Math.min(1, (now - begin) / 2350)
      const k = Math.min(1, t * 1.28)
      window.scrollTo({ top: base * (1 - k * k * (3 - 2 * k)), behavior: "instant" })
      const [x, y] = point(t)
      const [nx, ny] = point(t + 0.001)
      const rotation = (Math.atan2(ny - y, nx - x) * 180) / Math.PI
      const scale = 0.5 + 0.7 * Math.sin(Math.PI * t)
      plane.setAttribute("transform", `translate(${x} ${y}) rotate(${rotation}) scale(${scale})`)
      trail.setAttribute(
        "points",
        Array.from({ length: 27 }, (_, i) => point(Math.max(0, t - i * 0.008)).join(" ")).join(" "),
      )
      layer?.setAttribute("opacity", String(Math.min(1, (1 - t) * 7)))
      if (t >= 1) {
        finished = true
        target?.dispatchEvent(new Event("lake-ripple"))
        stop()
        return
      }
      frame = requestAnimationFrame(draw)
    }
    window.addEventListener("wheel", stop, { passive: true })
    window.addEventListener("touchstart", stop, { passive: true })
    window.addEventListener("keydown", stop)
    window.addEventListener("resize", stop)
    media.addEventListener("change", stop)
    frame = requestAnimationFrame(draw)
    return () => {
      if (!finished) stop()
    }
  }, [])
  return (
    <>
      <span role="status" className="sr-only">
        {language === "es" ? "Mensaje enviado" : "Message sent"}
      </span>
      <svg ref={svg} aria-hidden="true" className="paper-flight" opacity="0">
        <polyline
          fill="none"
          stroke="currentColor"
          strokeWidth="1.3"
          strokeDasharray="2 6"
          strokeLinecap="round"
          opacity=".5"
        />
        <g fill="currentColor">
          <path d="M-14 -12L18 0L-9 1Z" />
          <path d="M-14 12L18 0L-9 1Z" opacity=".66" />
          <path d="M-9 1L-5 7L18 0Z" opacity=".75" />
        </g>
      </svg>
    </>
  )
}
