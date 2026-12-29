import { baseline, dot, pathData, wings } from "../mark-path"

// Sample the same paths as the navbar, then send ink from each label to the mark.
export function inkFlight(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  pieces: { x: number; y: number; w: number; h: number; homeX: number; homeY: number }[],
) {
  const mask = document.createElement("canvas")
  mask.width = 132
  mask.height = 78
  const c = mask.getContext("2d")!
  c.scale(3, 3)
  for (const { x, outline } of wings) {
    c.save()
    c.translate(x, baseline)
    c.fill(new Path2D(pathData(outline)))
    c.restore()
  }
  c.beginPath()
  c.arc(dot.cx, dot.cy, dot.r, 0, Math.PI * 2)
  c.fill()
  const pixels = c.getImageData(0, 0, 132, 78).data
  const scale = Math.min(width / 190, height / 102, 1.6)
  const dots: {
    x: number
    y: number
    endX: number
    endY: number
    mx: number
    my: number
    drift: number
    lift: number
    delay: number
  }[] = []
  for (let i = 0; i < pixels.length; i += 4) {
    if (pixels[i + 3] < 120 || Math.random() < 0.32) continue
    const piece = pieces[dots.length % pieces.length]
    const dx = (Math.random() - 0.5) * piece.w
    const dy = (Math.random() - 0.5) * piece.h
    dots.push({
      x: piece.x + dx,
      y: piece.y + dy,
      endX: piece.homeX + dx,
      endY: piece.homeY + dy,
      mx: width / 2 + (((i / 4) % 132) - 66) * scale,
      my: height / 2 + (Math.floor(i / 528) - 40) * scale,
      drift: (Math.random() - 0.5) * 86,
      lift: (Math.random() - 0.5) * height,
      delay: Math.random() * 180,
    })
  }
  return (elapsed: number) => {
    const returning = elapsed > 1850
    for (const d of dots) {
      const t = Math.min(1, Math.max(0, ((returning ? elapsed - 1850 : elapsed) - d.delay) / 700))
      const f = t * t * (3 - 2 * t)
      const scatter = Math.sin(Math.PI * f)
      const k = returning ? f : 1 - f
      const x = d.mx + ((returning ? d.endX : d.x) - d.mx) * k + scatter * d.drift
      const y = d.my + ((returning ? d.endY : d.y) - d.my) * k + scatter * d.lift
      ctx.fillRect(x, y, scale * 1.14, scale * 1.14)
    }
  }
}
