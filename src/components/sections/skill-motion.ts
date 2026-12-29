import { inkFlight } from "./skill-ink"

const groups = [
  ["React", "Next.js", "TypeScript", "Tailwind CSS", "shadcn/ui"],
  ["Astro", "Vite", "Sass", "Tailwind CSS"],
  ["React", "TanStack", "tRPC", "Vite"],
  ["Node.js", "Express.js", "Hono", "NestJS", "TypeScript"],
  ["PostgreSQL", "Drizzle ORM", "Prisma", "TypeORM"],
  ["Docker", "Redis", "MongoDB", "PostgreSQL"],
  ["Vitest", "Vite", "Jest", "TypeScript"],
  ["Git", "GitHub", "Docker"],
  ["NestJS", "TypeORM", "Jest"],
  ["Next.js", "Prisma", "tRPC"],
]

type Point = { x: number; y: number }
type Piece = Point & {
  el: HTMLButtonElement
  w: number
  h: number
  homeX: number
  homeY: number
  vx: number
  vy: number
}
const bound = (n: number, min: number, max: number) => Math.max(min, Math.min(n, max))
const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y)

// Penalize connections that would disappear behind a third label.
function blocked(from: Point, to: Point, box: Point, p: Piece) {
  for (let t = 0.12; t < 1; t += 0.08) {
    const x = from.x + (to.x - from.x) * t,
      y = from.y + (to.y - from.y) * t
    if (Math.abs(x - box.x) < p.w / 2 + 3 && Math.abs(y - box.y) < p.h / 2 + 3) return true
  }
  return false
}

// Find open positions around the selected label without clipping the longer names.
function constellation(center: Piece, pieces: Piece[], width: number, height: number) {
  const name = center.el.textContent!
  const names = new Set(groups.filter(g => g.includes(name)).flat())
  names.delete(name)
  const slots = new Map<Piece, Point>()
  slots.set(center, { x: center.homeX, y: center.homeY })
  for (const label of names) {
    const p = pieces.find(item => item.el.textContent === label)
    if (!p) continue
    let best: Point | undefined,
      cost = Infinity
    for (let y = p.h / 2 + 1; y <= height - p.h / 2; y += 6) {
      for (let x = p.w / 2 + 1; x <= width - p.w / 2; x += 6) {
        const point = { x, y }
        let score = distance(point, center) + distance(point, p) * 0.25
        for (const [other, pos] of slots) {
          const dx = Math.abs(pos.x - x) - (other.w + p.w) / 2
          const dy = Math.abs(pos.y - y) - (other.h + p.h) / 2
          if (dx < 13 && dy < 12) {
            score = Infinity
            break
          }
          if (other !== center) {
            if (blocked(center, point, pos, other) || blocked(center, pos, point, p)) score += 500
            const angle =
              Math.atan2(y - center.y, x - center.x) -
              Math.atan2(pos.y - center.y, pos.x - center.x)
            score += Math.max(0, Math.cos(angle) - 0.6) * 250
          }
        }
        if (score < cost) {
          cost = score
          best = point
        }
      }
    }
    if (best) slots.set(p, best)
    if (slots.size === 5) break
  }
  return slots
}

// Resolve contacts on the shallower axis. A held label transfers its momentum.
function collide(a: Piece, b: Piece, held: Piece | null, scale: number) {
  const dx = ((a.w + b.w) * scale) / 2 + 1 - Math.abs(a.x - b.x)
  const dy = ((a.h + b.h) * scale) / 2 + 1 - Math.abs(a.y - b.y)
  if (dx <= 0 || dy <= 0) return
  const axis = dx < dy ? "x" : "y",
    v = dx < dy ? "vx" : "vy"
  const sign = a[axis] < b[axis] ? -1 : 1
  const overlap = sign * Math.min(dx, dy)
  const impulse = Math.min(0, (a[v] - b[v]) * sign) * 1.52 * sign
  const share = a === held ? 0 : b === held ? 1 : 0.5
  a[axis] += overlap * share
  b[axis] -= overlap * (1 - share)
  a[v] -= impulse * share
  b[v] += impulse * (1 - share)
}

export function startSkills(field: HTMLDivElement) {
  const canvas = field.querySelector("canvas")!
  const status = field.querySelector<HTMLElement>('[role="status"]')!
  const ctx = canvas.getContext("2d")!
  const motion = matchMedia("(prefers-reduced-motion: reduce)")
  const controller = new AbortController()
  const { signal } = controller
  let width = 0,
    height = 0,
    pieces: Piece[] = []
  let focus: Piece | null = null,
    held: Piece | null = null,
    cursor: Point | null = null
  let slots = new Map<Piece, Point>()
  let frame = 0,
    previous = 0,
    until = 0,
    burstAt = -Infinity
  let ink: ReturnType<typeof inkFlight> | null = null,
    inkStart = 0
  let hoverTimer = 0,
    tapTimer = 0,
    lastTap = -Infinity
  function wake(duration = 1100) {
    const now = performance.now()
    until = now + duration
    if (!frame) {
      previous = now
      frame = requestAnimationFrame(draw)
    }
  }
  function select(p: Piece | null) {
    clearTimeout(hoverTimer)
    clearTimeout(tapTimer)
    if (ink || focus === p) return
    focus = p
    slots = p ? constellation(p, pieces, width, height) : new Map()
    field.toggleAttribute("data-network", !!p)
    status.textContent = Array.from(slots.keys())
      .filter(item => item !== p)
      .map(item => item.el.textContent)
      .join(", ")
    for (const item of pieces) {
      item.el.setAttribute("aria-pressed", String(p === item))
      item.el.toggleAttribute("data-linked", item !== p && slots.has(item))
    }
    wake()
  }
  function layout() {
    ink = null
    if (pointer !== -1) release()
    held = null
    cursor = null
    select(null)
    clearTimeout(hoverTimer)
    width = field.clientWidth
    height = field.clientHeight
    const ratio = Math.min(devicePixelRatio, 2)
    canvas.width = width * ratio
    canvas.height = height * ratio
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
    pieces = Array.from(field.querySelectorAll("button"), el => {
      el.removeAttribute("data-held")
      el.style.cssText = ""
      const w = el.offsetWidth,
        h = el.offsetHeight
      const x = el.offsetLeft + w / 2,
        y = el.offsetTop + h / 2
      return { el, x, y, w, h, homeX: x, homeY: y, vx: 0, vy: 0 }
    })
  }
  function walls(p: Piece) {
    const x = bound(p.x, p.w / 2, width - p.w / 2),
      y = bound(p.y, p.h / 2, height - p.h / 2)
    if (x !== p.x) p.vx *= -0.6
    if (y !== p.y) p.vy *= -0.6
    p.x = x
    p.y = y
  }
  function step(dt: number, now: number, scale: number) {
    const exploding = now - burstAt < 700
    for (const p of pieces) {
      if (p === held) continue
      const target = slots.get(p)
      const k = target ? 170 : exploding ? 6 : 95
      const drag = Math.exp(-dt * (target ? 21 : exploding ? 1.2 : 12))
      let ax = ((target?.x ?? p.homeX) - p.x) * k
      let ay = ((target?.y ?? p.homeY) - p.y) * k
      if (cursor && !focus && !held && !exploding) {
        const force = Math.max(0, 1 - distance(cursor, p) / 95) * 14
        ax += (cursor.x - p.x) * force
        ay += (cursor.y - p.y) * force
      }
      p.vx = bound((p.vx + ax * dt) * drag, -950, 950)
      p.vy = bound((p.vy + ay * dt) * drag, -950, 950)
      p.x += p.vx * dt
      p.y += p.vy * dt
      walls(p)
    }
    if (!focus && (held || now < until - 520)) {
      for (let i = 0; i < pieces.length; i++) {
        for (let j = i + 1; j < pieces.length; j++) collide(pieces[i], pieces[j], held, scale)
      }
      for (const p of pieces) walls(p)
    }
  }
  function draw(now: number) {
    frame = 0
    ctx.clearRect(0, 0, width, height)
    if (ink) {
      const elapsed = now - inkStart
      const opacity = bound(Math.min(elapsed / 210, (2780 - elapsed) / 240), 0, 1)
      ctx.globalAlpha = opacity
      ink(elapsed)
      ctx.globalAlpha = 1
      for (const p of pieces) {
        p.el.style.opacity = String(1 - opacity)
        if (elapsed > 250) p.el.style.transform = ""
      }
      if (elapsed < 2780) {
        frame = requestAnimationFrame(draw)
        return
      }
      ink = null
      layout()
      return
    }
    if (held && now - lastTime > 95) held.vx = held.vy = 0
    const resting = now >= until || motion.matches
    let dt = Math.min(0.05, (now - previous) / 1000)
    previous = now
    const age = Math.min(1040, now - burstAt)
    const power = resting ? 0 : bound(Math.min(age / 110, (1040 - age) / 340), 0, 1)
    const scale = 1 - 0.43 * power
    if (age > 100 && age < 700) dt *= 0.32
    while (dt > 0 && !resting) {
      step(Math.min(dt, 1 / 120), now, scale)
      dt -= 1 / 120
    }
    for (const p of pieces) {
      if (resting && p !== held) {
        const target = motion.matches ? null : slots.get(p)
        p.x = target?.x ?? p.homeX
        p.y = target?.y ?? p.homeY
        p.vx = p.vy = 0
      }
      const angle = bound(p.vx * 0.017, -12, 12) + power * 27 * Math.sin(p.homeX + age * 0.004)
      p.el.style.transform =
        p.x === p.homeX && p.y === p.homeY && !angle && scale === 1
          ? ""
          : `translate(${p.x - p.homeX}px,${p.y - p.homeY}px) rotate(${angle}deg) scale(${scale})`
    }
    if (focus) {
      ctx.strokeStyle = getComputedStyle(canvas).color
      ctx.globalAlpha = 0.75
      ctx.lineWidth = 1.4
      ctx.lineCap = "round"
      ctx.setLineDash([0.3, 4])
      for (const p of slots.keys()) {
        if (p === focus) continue
        ctx.beginPath()
        ctx.moveTo(focus.x, focus.y)
        ctx.lineTo(p.x, p.y)
        ctx.stroke()
      }
      ctx.globalAlpha = 1
    }
    if (!resting) frame = requestAnimationFrame(draw)
  }
  function burst(point: Point) {
    if (ink || motion.matches) return
    select(null)
    cursor = null
    burstAt = performance.now()
    for (const p of pieces) {
      const angle = Math.atan2(p.y - point.y, p.x - point.x) + (Math.random() - 0.5) * 0.55
      const speed = 420 + Math.random() * 380
      p.vx = Math.cos(angle) * speed
      p.vy = Math.sin(angle) * speed
    }
    wake(1800)
  }
  function shake() {
    if (ink || motion.matches) return
    cursor = null
    select(null)
    ctx.fillStyle = getComputedStyle(canvas).color
    ink = inkFlight(ctx, width, height, pieces)
    inkStart = performance.now()
    wake()
  }
  function local(e: PointerEvent) {
    const box = field.getBoundingClientRect()
    return { x: e.clientX - box.left, y: e.clientY - box.top }
  }
  const pieceAt = (e: Event) => pieces.find(p => p.el === e.target) ?? null
  let pointer = -1,
    origin = { x: 0, y: 0 },
    offset = origin,
    last = origin,
    turn = origin
  let moved = false,
    lastTime = 0,
    reversals = 0,
    lastTurn = 0,
    axis: "x" | "y" = "x",
    direction = 0
  function release() {
    const p = held
    held = null
    if (field.hasPointerCapture(pointer)) field.releasePointerCapture(pointer)
    pointer = -1
    p?.el.removeAttribute("data-held")
    wake(1500)
  }
  field.addEventListener(
    "pointerdown",
    e => {
      if (!e.isPrimary || e.button !== 0 || ink) return
      clearTimeout(hoverTimer)
      clearTimeout(tapTimer)
      held = pieceAt(e)
      pointer = e.pointerId
      origin = last = turn = local(e)
      lastTime = lastTurn = e.timeStamp
      moved = false
      direction = reversals = 0
      field.setPointerCapture(pointer)
      if (held) {
        offset = { x: last.x - held.x, y: last.y - held.y }
        held.vx = held.vy = 0
      }
    },
    { signal },
  )
  field.addEventListener(
    "pointermove",
    e => {
      if (!e.isPrimary || ink) return
      const point = local(e)
      if (pointer !== -1 && pointer === e.pointerId) {
        if (!moved && distance(origin, point) < 5) return
        if (!moved) {
          axis = Math.abs(point.x - origin.x) > Math.abs(point.y - origin.y) ? "x" : "y"
          moved = true
          select(null)
        }
        if (!held || motion.matches) return
        held.el.setAttribute("data-held", "")
        const dt = Math.max(8, e.timeStamp - lastTime)
        held.vx = bound(((point.x - last.x) * 1000) / dt, -900, 900)
        held.vy = bound(((point.y - last.y) * 1000) / dt, -900, 900)
        held.x = point.x - offset.x
        held.y = point.y - offset.y
        walls(held)
        last = point
        lastTime = e.timeStamp
        const delta = point[axis] - turn[axis]
        if (Math.abs(delta) >= 23) {
          const sign = Math.sign(delta)
          if (e.timeStamp - lastTurn > 350) reversals = 0
          else if (direction && sign !== direction) reversals++
          direction = sign
          turn = point
          lastTurn = e.timeStamp
        }
        if (reversals >= 3) {
          release()
          shake()
        }
        wake()
        return
      }
      if (e.pointerType !== "mouse" || e.buttons) return
      cursor = point
      if (
        focus &&
        Math.abs(point.x - focus.x) < focus.w / 2 + 3 &&
        Math.abs(point.y - focus.y) < focus.h / 2 + 3
      )
        return
      if (focus) select(null)
      clearTimeout(hoverTimer)
      const p = pieceAt(e)
      if (p && performance.now() - burstAt > 1100)
        hoverTimer = window.setTimeout(() => select(p), 350)
      if (performance.now() - burstAt > 1100) wake()
    },
    { signal },
  )
  field.addEventListener(
    "pointerleave",
    e => {
      if (e.pointerType !== "mouse" || held) return
      cursor = null
      if (focus || hoverTimer) select(null)
      if (!ink && performance.now() - burstAt > 1000) wake()
    },
    { signal },
  )
  field.addEventListener(
    "pointerup",
    e => {
      if (e.pointerId !== pointer) return
      const piece = held
      if (piece && e.timeStamp - lastTime > 95) piece.vx = piece.vy = 0
      release()
      if (moved) {
        lastTap = -Infinity
        return
      }
      if (e.timeStamp - lastTap < 340 && distance(lastTapPoint, origin) < 32 && !motion.matches) {
        lastTap = -Infinity
        burst(origin)
      } else {
        lastTap = e.timeStamp
        lastTapPoint = origin
        select(focus === piece ? null : piece)
        if (focus) tapTimer = window.setTimeout(() => select(null), 2800)
      }
    },
    { signal },
  )
  let lastTapPoint = origin
  field.addEventListener("pointercancel", release, { signal })
  field.addEventListener(
    "lostpointercapture",
    e => {
      if (e.pointerId === pointer) release()
    },
    { signal },
  )
  field.addEventListener(
    "click",
    e => {
      if (e.detail !== 0) return
      const p = pieceAt(e)
      select(focus === p ? null : p)
    },
    { signal },
  )
  field.addEventListener(
    "focusout",
    () => {
      if (!held) select(null)
    },
    { signal },
  )
  field.addEventListener(
    "keydown",
    e => {
      if (e.altKey || e.ctrlKey || e.metaKey || e.repeat) return
      if (e.key === "Escape") select(null)
      if (e.key.toLowerCase() === "s") shake()
      if (e.key.toLowerCase() === "b") burst({ x: width / 2, y: height / 2 })
    },
    { signal },
  )
  layout()
  const observer = new ResizeObserver(() => {
    if (field.clientWidth !== width || field.clientHeight !== height) layout()
  })
  observer.observe(field)
  const intro = new IntersectionObserver(
    entries => {
      if (!entries.some(e => e.isIntersecting)) return
      intro.disconnect()
      if (motion.matches || held || ink || focus) return
      for (const p of pieces) {
        p.y -= Math.min(64, p.homeY * 0.65)
        p.el.animate(
          [
            { opacity: 0, translate: "0 -18px" },
            { opacity: 1, translate: "0 3px", offset: 0.68 },
            { opacity: 1, translate: "0 0" },
          ],
          {
            duration: 390,
            delay: (height - p.homeY) * 1.2 + Math.random() * 70,
            fill: "backwards",
            easing: "ease-in",
          },
        )
        p.vy = 150 + Math.random() * 180
        p.vx = (Math.random() - 0.5) * 115
      }
      wake()
    },
    { threshold: 0.25 },
  )
  intro.observe(field)
  motion.addEventListener("change", layout, { signal })
  return () => {
    controller.abort()
    intro.disconnect()
    observer.disconnect()
    cancelAnimationFrame(frame)
    clearTimeout(hoverTimer)
    clearTimeout(tapTimer)
  }
}
