import { useEffect, useRef } from "react"
import landscapeUrl from "@/assets/bariloche.webp"
import { paintAndes } from "./andes-color"
import { useLanguage } from "./providers/language-provider"
import { prepareLake, sail } from "./sailboat"
import { lightSky, nightLights, skyPhase } from "./sky"

const width = 1086
const height = 362
const clampFade = (elapsed: number) => Math.min(1, Math.max(0, 1 - elapsed / 650))

const scene = { place: "Bariloche, Río Negro", x: 0.4812, y: 0.305 }

// Sample the ink density once. Darker patches get more particles.
function sampleInk(ctx: CanvasRenderingContext2D, image: HTMLImageElement) {
  ctx.drawImage(image, 0, 0, width, height)
  const source = ctx.getImageData(0, 0, width, height)
  const pixels = source.data
  // The optimized engraving is already grayscale.
  const points = []
  for (let y = 0; y < height; y += 2) {
    for (let x = 0; x < width; x += 2) {
      const index = (y * width + x) * 4
      const shade = pixels[index]
      if (Math.random() < (243 - shade) / 236) {
        points.push({
          x,
          y,
          drift: Math.random() - 0.5,
          lift: Math.random(),
          size: 1 + Math.random() * 2.5,
        })
      }
    }
  }
  return { points, source }
}

// Let the paper show through around the night scene. The engraving's ink
// density preserves fine architectural details where the sky fades out.
async function paperVignette(source: ImageData) {
  const mask = document.createElement("canvas")
  mask.width = width
  mask.height = height
  const ctx = mask.getContext("2d")!
  const pixels = ctx.createImageData(width, height)
  const smooth = (value: number) => {
    const t = Math.min(1, Math.max(0, value))
    return t * t * (3 - 2 * t)
  }
  const columns = Array.from({ length: width }, (_, col) => {
    const x = col / width
    const edge = Math.min(x, 1 - x)
    return {
      edge,
      start: 0.012 + 0.013 * Math.cos(x * 12),
      top: 0.3 + 0.025 * Math.sin(x * 11),
      bottom: 0.22 + 0.025 * Math.sin(x * 22),
      detail: smooth(edge / 0.045),
    }
  })
  for (let row = 0; row < height; row++) {
    if (row % 64 === 0) await new Promise<void>(resolve => setTimeout(resolve, 0))
    const y = row / height
    const sideWidth = 0.125 + 0.035 * Math.cos(y * 6)
    const amount = smooth(y / 0.07) * smooth((1 - y) / 0.09)
    for (let col = 0; col < width; col++) {
      const i = (row * width + col) * 4
      const c = columns[col]
      const wash =
        smooth(c.edge / sideWidth) * smooth((y - c.start) / c.top) * smooth((1 - y) / c.bottom)
      const detail = (1 - source.data[i] / 255) * c.detail * amount
      pixels.data[i + 3] = 255 * (1 - wash) * (1 - detail * 0.59)
    }
  }
  ctx.putImageData(pixels, 0, 0)
  return mask
}

function animateInk(canvas: HTMLCanvasElement, image: HTMLImageElement, button: HTMLButtonElement) {
  const ctx = canvas.getContext("2d")
  if (!ctx) return
  const { points, source } = sampleInk(ctx, image)
  const ink = document.createElement("canvas")
  ink.width = width
  ink.height = height
  ink.getContext("2d")!.drawImage(canvas, 0, 0)
  let ready = false,
    disposed = false,
    preparing = false,
    visible = true
  const { lake, boat } = prepareLake(source)
  let vignette: HTMLCanvasElement | undefined
  const shore = document.createElement("canvas")
  shore.width = width
  shore.height = height
  shore.getContext("2d")!.putImageData(lake, 0, 0)
  const frame = document.createElement("canvas")
  frame.width = width
  frame.height = height
  const surface = frame.getContext("2d")!
  const sprite = document.createElement("canvas")
  sprite.width = boat.width
  sprite.height = boat.height
  const spriteCtx = sprite.getContext("2d")!
  let dark = false
  let phase: ReturnType<typeof skyPhase> = skyPhase()
  let entryX = 0,
    entryY = 0,
    entered = -Infinity,
    exited = -Infinity
  function enter(event: Event) {
    const { x, y } = (event as CustomEvent<{ x: number; y: number }>).detail
    entryX = x * width
    entryY = y * height
    entered = performance.now()
    exited = Infinity
    syncPalette()
  }
  async function syncPalette() {
    if (preparing || disposed || motion.matches) return
    const nextDark = document.documentElement.classList.contains("dark")
    const next = skyPhase()
    // Cache all full-frame filtering and edge blending until the palette changes.
    if (!ready || phase !== next || dark !== nextDark) {
      preparing = true
      const night = next === "night"
      const needsMask = nextDark !== night || next === "dawn" || next === "dusk"
      const color = await paintAndes(lake, night)
      if (disposed) return
      if (needsMask) vignette ??= await paperVignette(lake)
      if (disposed) return
      lightSky(color, next, scene.x, scene.y)
      phase = next
      dark = nextDark
      surface.save()
      if (dark !== night) surface.filter = "invert(1)"
      surface.drawImage(color, 0, 0)
      surface.restore()
      if (needsMask && vignette) {
        surface.globalCompositeOperation = "destination-out"
        surface.drawImage(vignette, 0, 0)
        surface.globalCompositeOperation = "destination-over"
        surface.drawImage(shore, 0, 0)
        surface.globalCompositeOperation = "source-over"
      }
      spriteCtx.clearRect(0, 0, boat.width, boat.height)
      spriteCtx.filter = night
        ? dark
          ? "invert(1) brightness(1.35)"
          : "invert(1) brightness(1.35) invert(1)"
        : dark
          ? "invert(1)"
          : "none"
      spriteCtx.drawImage(boat, 0, 0)
      ready = true
      preparing = false
      if (dark !== document.documentElement.classList.contains("dark")) return void syncPalette()
    }
    button.dataset.phase = phase
    if (exited === Infinity) wake()
  }
  function exit() {
    exited = performance.now()
    wake()
  }
  const motion = matchMedia("(prefers-reduced-motion: reduce)")
  let raf = 0,
    previous = 0
  let pointerX = 0,
    pointerY = 0,
    targetX = 0,
    targetY = 0,
    lastMove = -Infinity,
    force = 0
  let originX = 0,
    originY = 0,
    start = -Infinity
  const radius = 126
  function draw(now: number) {
    if (!ctx) return
    raf = 0
    const dt = Math.min(50, now - previous)
    previous = now
    const age = Math.max(0, now - start)
    const wave = age * 0.84
    const follow = 1 - Math.exp(-dt / 72)
    pointerX += (targetX - pointerX) * follow
    pointerY += (targetY - pointerY) * follow
    const hover = now - lastMove < 900
    force += ((hover ? 1 : 0) - force) * (1 - Math.exp(-dt / 130))
    const vivid = clampFade(now - exited)
    const reveal = now - entered
    const particlesActive = hover || force >= 0.005 || age <= 1650
    if (!visible) return
    if (motion.matches || (!vivid && !particlesActive)) {
      canvas.hidden = true
      image.style.visibility = ""
      return
    }
    if (canvas.hidden) {
      canvas.hidden = false
      image.style.visibility = "hidden"
    }
    ctx.clearRect(0, 0, width, height)
    if (ready && vivid > 0) {
      const seconds = Math.max(0, reveal) / 1000
      ctx.globalAlpha = vivid
      ctx.drawImage(frame, 0, 0)
      ctx.globalAlpha = 1
      if (vivid > 0.5) sail(ctx, sprite, seconds, phase === "night", vivid * 2 - 1, dark)
      if (phase === "night") {
        // The dark theme inverts the final canvas, so draw lights as dark ink there.
        nightLights(ctx, reveal / 1000, dark, vivid)
      }
      if (reveal < 1250) {
        const radius = Math.max(1, reveal * 1.16 + 40)
        const wash = ctx.createRadialGradient(
          entryX,
          entryY,
          Math.max(0, radius - 220),
          entryX,
          entryY,
          radius,
        )
        wash.addColorStop(0, "black")
        wash.addColorStop(1, "transparent")
        ctx.globalCompositeOperation = "destination-in"
        ctx.fillStyle = wash
        ctx.fillRect(0, 0, width, height)
      }
      if (reveal < 1250 || vivid < 1) {
        ctx.globalCompositeOperation = "destination-over"
        if (reveal > 900) {
          ctx.globalAlpha = Math.max(0, 1 - vivid * 2)
          ctx.drawImage(ink, 0, 0)
          ctx.globalAlpha = 1
          ctx.drawImage(shore, 0, 0)
        } else ctx.drawImage(ink, 0, 0)
        ctx.globalCompositeOperation = "source-over"
      }
    } else ctx.drawImage(ink, 0, 0)
    if (!particlesActive) {
      if (vivid) wake()
      return
    }
    // Remove ink only where it is in motion, keeping fine engraving elsewhere.
    ctx.globalCompositeOperation = "destination-out"
    if (force > 0.005) {
      const brush = ctx.createRadialGradient(pointerX, pointerY, 0, pointerX, pointerY, radius)
      brush.addColorStop(0, "black")
      brush.addColorStop(0.38, "black")
      brush.addColorStop(1, "transparent")
      ctx.globalAlpha = force
      ctx.fillStyle = brush
      ctx.fillRect(pointerX - radius, pointerY - radius, 2 * radius, 2 * radius)
    }
    const spread = 180
    if (age < 1650) {
      const outer = wave + spread
      const ripple = ctx.createRadialGradient(originX, originY, 0, originX, originY, outer)
      ripple.addColorStop(0, "transparent")
      ripple.addColorStop(Math.max(0, (wave - spread) / outer), "transparent")
      ripple.addColorStop(wave / outer, "black")
      ripple.addColorStop(1, "transparent")
      ctx.globalAlpha = Math.min(1, age / 140)
      ctx.fillStyle = ripple
      ctx.fillRect(0, 0, width, height)
    }
    ctx.globalCompositeOperation = "source-over"
    ctx.fillStyle = "#111"
    for (const point of points) {
      const { x, y, drift, lift, size } = point
      const dx = x - pointerX,
        dy = y - pointerY
      const reach = force * Math.max(0, 1 - (dx * dx + dy * dy) / (radius * radius))
      if (reach === 0 && age > 1650) continue
      const distance = Math.sqrt((x - originX) ** 2 + (y - originY) ** 2)
      const pulse = Math.max(0, 1 - Math.abs(distance - wave) / spread) * Math.min(1, age / 140)
      const energy = Math.max(reach, pulse)
      if (energy < 0.015) continue
      const spiral = reach * reach
      const px =
        x +
        energy * drift * 70 -
        spiral * dy * 0.85 +
        ((pulse * (x - originX)) / (distance + 1)) * 36
      const py =
        y +
        spiral * dx * 0.85 -
        energy * lift * lift * 110 +
        Math.sin(now * 0.003 + drift * 24) * energy * 10
      ctx.globalAlpha = Math.min(1, energy * 1.45)
      ctx.fillRect(px, py, size, size)
    }
    ctx.globalAlpha = 1
    raf = requestAnimationFrame(draw)
  }
  function wake() {
    if (!raf && visible && !motion.matches) raf = requestAnimationFrame(draw)
  }
  function aim(event: PointerEvent) {
    if (event.pointerType === "touch") return
    const rect = button.getBoundingClientRect()
    targetX = ((event.clientX - rect.left) * width) / rect.width
    targetY = ((event.clientY - rect.top) * height) / rect.height
    if (force < 0.005) {
      pointerX = targetX
      pointerY = targetY
    }
    lastMove = performance.now()
    wake()
  }
  function leave() {
    lastMove = -Infinity
  }
  function ripple(event: MouseEvent) {
    const rect = button.getBoundingClientRect()
    originX = event.detail ? ((event.clientX - rect.left) * width) / rect.width : width * scene.x
    originY = event.detail ? ((event.clientY - rect.top) * height) / rect.height : height * scene.y
    start = performance.now()
    wake()
  }
  function lakeRipple() {
    originX = width * 0.59
    originY = height * 0.8
    start = performance.now()
    wake()
  }
  function preference() {
    button.disabled = motion.matches
  }
  const themeObserver = new MutationObserver(() => {
    if (exited === Infinity) syncPalette()
  })
  themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] })
  preference()
  const visibility = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    if (visible) {
      if (!ready) void syncPalette()
      if (exited === Infinity || !canvas.hidden) wake()
    } else {
      cancelAnimationFrame(raf)
      raf = 0
    }
  })
  visibility.observe(button)
  motion.addEventListener("change", preference)
  button.addEventListener("pointermove", aim)
  button.addEventListener("pointerleave", leave)
  button.addEventListener("click", ripple)
  button.addEventListener("flight-enter", enter)
  button.addEventListener("flight-end", exit)
  button.addEventListener("lake-ripple", lakeRipple)
  return () => {
    disposed = true
    visibility.disconnect()
    themeObserver.disconnect()
    cancelAnimationFrame(raf)
    motion.removeEventListener("change", preference)
    button.removeEventListener("pointermove", aim)
    button.removeEventListener("pointerleave", leave)
    button.removeEventListener("click", ripple)
    button.removeEventListener("flight-enter", enter)
    button.removeEventListener("flight-end", exit)
    button.removeEventListener("lake-ripple", lakeRipple)
    image.style.visibility = ""
    canvas.hidden = true
  }
}

export default function Landscape() {
  const { language } = useLanguage()
  const { place } = scene
  const button = useRef<HTMLButtonElement>(null)
  const image = useRef<HTMLImageElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const img = image.current
    if (!img) return
    const media = matchMedia("(prefers-reduced-motion: reduce)")
    let intro: number | undefined
    let dispose: (() => void) | undefined
    function initialize() {
      if (!canvas.current || !button.current || !img || dispose) return
      button.current.disabled = media.matches
      if (media.matches || !img.naturalWidth) return
      dispose = animateInk(canvas.current, img, button.current)
      intro = window.setTimeout(() => window.dispatchEvent(new Event("landscape-ready")), 500)
    }
    media.addEventListener("change", initialize)
    if (img.complete && img.naturalWidth) initialize()
    else img.addEventListener("load", initialize, { once: true })
    return () => {
      media.removeEventListener("change", initialize)
      window.clearTimeout(intro)
      img.removeEventListener("load", initialize)
      dispose?.()
    }
  }, [])
  return (
    <button
      type="button"
      className="landscape"
      data-sun-x={scene.x}
      data-sun-y={scene.y}
      ref={button}
      aria-label={
        language === "es"
          ? `Crear una onda de tinta en ${place}`
          : `Send an ink ripple across ${place}`
      }
    >
      <img
        ref={image}
        src={landscapeUrl}
        fetchPriority="high"
        alt=""
        width={width}
        height={height}
      />
      <canvas hidden ref={canvas} width={width} height={height} aria-hidden="true" />
    </button>
  )
}
