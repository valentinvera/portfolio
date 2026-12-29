import { useCallback, useEffect, useRef } from "react"
import { useLanguage } from "@/components/providers/language-provider"

import { baseline, menuDot as dot, pathData, type Vertex, wings } from "./mark-path"

const clamp = (t: number) => Math.max(0, Math.min(1, t))
const ease = (t: number) => t * t * (3 - 2 * t)
const mix = (a: number, b: number, t: number) => a + (b - a) * t

// Smooth path through waypoints in landscape coordinates.
function curve(points: number[], t: number) {
  const u = t * (points.length - 1)
  const i = Math.min(Math.floor(u), points.length - 2)
  const f = u - i
  const a = points[Math.max(0, i - 1)],
    b = points[i],
    c = points[i + 1],
    d = points[Math.min(i + 2, points.length - 1)]
  return b + 0.5 * f * (c - a + f * (2 * a - 5 * b + 4 * c - d + f * (3 * (b - c) + d - a)))
}

function launch(svg: SVGSVGElement, landscape: HTMLElement) {
  const bounds = svg.getBoundingClientRect()
  const scene = landscape.getBoundingClientRect()
  const scale = 44 / bounds.width
  const w = scene.width * scale,
    h = scene.height * scale
  const left = (scene.left - bounds.left) * scale,
    top = (scene.top - bounds.top) * scale
  const birds = Array.from(svg.querySelectorAll<SVGGElement>(".wing")).map((group, i) => {
    const { x: offset, outline } = wings[i]
    const xs = [
      offset,
      left + w * 0.12,
      left + w * 0.32,
      left + w * 0.57,
      left + w * 0.83,
      left + w * 0.92,
      left + w * 0.69,
      left + w * 0.59,
      left + w * 0.3,
      left + w * 0.1,
      offset,
    ]
    const ys = [
      baseline,
      top + h * 0.07,
      top + h * 0.02,
      top + h * 0.25,
      top + h * 0.14,
      top + h * 0.47,
      top + h * 0.68,
      top + h * 0.8,
      top + h * 0.46,
      top + h * 0.31,
      baseline,
    ]
    return {
      group,
      offset,
      outline,
      xs,
      ys,
      shape: group.querySelector("path")!,
      fold: group.querySelector("polygon")!,
      trail: svg.querySelectorAll("polyline")[i],
    }
  })
  const stopDot = svg.querySelector("circle")!
  const sunX = left + w * Number(landscape.dataset.sunX)
  const sunY = top + h * Number(landscape.dataset.sunY)
  const foldTime = 290
  const duration = 4700 + foldTime * 2
  function moveDot(ms: number) {
    // Rewind the same path on landing. All coordinates are in the mark's viewBox.
    const time = Math.min(ms, duration - ms)
    const travel = ease(clamp((time - 140) / 1260))
    const arc = Math.sin(Math.PI * travel)
    const x = mix(dot.cx, sunX, travel)
    const y = mix(dot.cy, sunY, travel) - 0.23 * h * arc
    const merge = ease(clamp((time - 1210) / 310))
    stopDot.setAttribute("transform", `translate(${x - dot.cx} ${y - dot.cy})`)
    stopDot.setAttribute("r", String(mix(dot.r, w * 0.02, merge)))
    stopDot.setAttribute("opacity", String(1 - merge))
  }
  const start = performance.now()
  let frame = 0,
    entered = false,
    splashed = false
  const media = matchMedia("(prefers-reduced-motion: reduce)")
  function stop() {
    cancelAnimationFrame(frame)
    if (entered) landscape.dispatchEvent(new Event("flight-end"))
    svg.removeAttribute("data-flying")
    stopDot.removeAttribute("transform")
    stopDot.removeAttribute("opacity")
    stopDot.setAttribute("r", String(dot.r))
    for (const { group, shape, offset, outline, trail, fold } of birds) {
      group.setAttribute("transform", `translate(${offset} ${baseline})`)
      shape.setAttribute("d", pathData(outline, 0, "menu"))
      fold.removeAttribute("points")
      trail.removeAttribute("points")
    }
    window.removeEventListener("resize", stop)
    media.removeEventListener("change", stop)
  }
  function draw(now: number) {
    const elapsed = Math.max(0, now - start)
    if (elapsed >= duration) {
      stop()
      return
    }
    moveDot(elapsed)
    birds.forEach(({ group, xs, ys, shape, trail, fold, outline }, i) => {
      const launchTime = elapsed - foldTime - i * 260
      const t = clamp(launchTime / 4440)
      // Pull the wingtips in, then release them as each bird lifts off.
      const tuck =
        ease(clamp((launchTime + 280) / 190)) * (1 - ease(clamp((launchTime + 90) / 180)))
      const open = ease(clamp(Math.min(t, 1 - t) * 12))
      const flap = Math.sin(t * 76 + i)
      const pos = (u: number) => [curve(xs, u), curve(ys, u) + i * open * 13 * Math.sin(u * 9)]
      const [x, y] = pos(t)
      if (!entered && y >= top && x >= left && x <= left + w) {
        entered = true
        landscape.dispatchEvent(
          new CustomEvent("flight-enter", {
            detail: { x: (x - left) / w, y: (y - top) / h },
          }),
        )
      }
      const [nx, ny] = pos(Math.min(1, t + 0.003))
      const bank = Math.atan2(ny - y, Math.abs(nx - x) + 0.2) * 32 * Math.sign(nx - x)
      const size = mix(1, (w < 500 ? 0.73 : 1) * (0.94 + 0.17 * Math.cos(t * 12)), open)
      group.setAttribute(
        "transform",
        `translate(${x} ${y}) rotate(${bank * open}) scale(${size * (1 - 0.09 * tuck)} ${size * (1 - 0.18 * tuck)})`,
      )
      const tip = -8 + flap * 13
      const span = 22 - Math.abs(flap) * 5
      const elbow = -5 + flap * 5
      const joint = -1 + flap * 5
      // Keep the same path commands through the fold. Mirror the second
      // silhouette so neither wing has to turn inside out during takeoff.
      const flying: Vertex[] = [
        [-span, tip],
        [-10, elbow],
        [-10, elbow],
        [0, -3],
        [10, elbow],
        [span, tip],
        [span, tip],
        [9, joint],
        [0, 4],
        [-9, joint],
        [-9, joint],
        // The detached tip folds into the leading edge of the wing.
        [span, tip],
        [span, tip],
        [span, tip],
      ]
      const points = outline.map(
        ([x, y], index): Vertex => [
          mix(x, flying[index][0] * (i ? -1 : 1), open),
          mix(y, flying[index][1], open),
        ],
      )
      shape.setAttribute("d", pathData(points, open, "menu"))
      const tail = nx < x ? open : -open
      fold.setAttribute("points", `0,${4 * open} ${6 * tail},${-open} ${10 * tail},${9 * open}`)
      const trace = []
      for (let j = 0; j <= 16; j++) trace.push(pos(Math.max(0, t - j * 0.004)).join(","))
      trail.setAttribute("points", trace.join(" "))
      trail.style.opacity = String(0.42 * open)
      if (!i && t >= 0.7 && !splashed) {
        splashed = true
        landscape.dispatchEvent(new Event("lake-ripple"))
      }
    })
    frame = requestAnimationFrame(draw)
  }
  svg.setAttribute("data-flying", "")
  window.addEventListener("resize", stop)
  media.addEventListener("change", stop)
  frame = requestAnimationFrame(draw)
  return stop
}

export default function Monogram() {
  const { copy } = useLanguage()
  const mark = useRef<SVGSVGElement>(null)
  const cancel = useRef<(() => void) | undefined>(undefined)
  const fly = useCallback(() => {
    const svg = mark.current
    const scene = document.querySelector<HTMLElement>(".landscape")
    if (
      !svg ||
      !scene ||
      svg.hasAttribute("data-flying") ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return
    cancel.current = launch(svg, scene)
  }, [])

  useEffect(() => {
    // A page opened in a background tab should fly when it becomes visible.
    function intro() {
      if (document.hidden) {
        document.addEventListener("visibilitychange", intro, { once: true })
      } else {
        fly()
      }
    }
    window.addEventListener("landscape-ready", intro)
    return () => {
      window.removeEventListener("landscape-ready", intro)
      document.removeEventListener("visibilitychange", intro)
      cancel.current?.()
    }
  }, [fly])

  return (
    <a
      className="monogram"
      href="/"
      aria-label={copy.navbar.navigation.label.house}
      onPointerEnter={e => {
        if (e.pointerType !== "touch") fly()
      }}
      onPointerUp={e => {
        if (e.pointerType === "touch") fly()
      }}
      onClick={e => {
        if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || e.button !== 0) return
        const scene = document.querySelector<HTMLElement>(".landscape")
        if (!scene || !mark.current) return
        e.preventDefault()
        window.scrollTo({ top: 0 })
        if (window.location.hash)
          window.history.replaceState(
            window.history.state,
            "",
            window.location.pathname + window.location.search,
          )
        if (e.detail === 0) fly()
      }}
    >
      <svg
        ref={mark}
        width="39"
        height="23"
        viewBox="0 0 44 26"
        fill="currentColor"
        aria-hidden="true"
      >
        <g stroke="currentColor" strokeDasharray="2 5" strokeLinecap="round" fill="none">
          <polyline />
          <polyline />
        </g>
        {wings.map(({ x, outline }) => (
          <g key={x} className="wing" transform={`translate(${x} ${baseline})`}>
            <path d={pathData(outline, 0, "menu")} />
            <polygon opacity=".6" />
          </g>
        ))}
        <circle {...dot} />
      </svg>
    </a>
  )
}
