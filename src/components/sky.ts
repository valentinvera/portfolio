const argentina = new Intl.DateTimeFormat("en-GB", {
  timeZone: "America/Argentina/Buenos_Aires",
  hour: "2-digit",
  hourCycle: "h23",
})

export function skyPhase(date = new Date()) {
  const hour = Number(argentina.format(date))
  if (hour < 6 || hour >= 20) return "night"
  if (hour < 9) return "dawn"
  if (hour < 18) return "day"
  return "dusk"
}

type Phase = ReturnType<typeof skyPhase>

// Coordinates are fractions of the drawing, independent of screen size.
export function lightSky(canvas: HTMLCanvasElement, phase: Phase, x: number, y: number) {
  const c = canvas.getContext("2d")!
  const { width: w, height: h } = canvas
  c.save()
  c.resetTransform()
  if (phase === "dawn" || phase === "dusk") {
    const wash = c.createRadialGradient(x * w, y * h, 0, x * w, y * h, w * 0.54)
    wash.addColorStop(0, phase === "dawn" ? "#ffdda2b0" : "#ff9560ba")
    wash.addColorStop(0.44, phase === "dawn" ? "#ffadbb66" : "#eb608688")
    wash.addColorStop(1, phase === "dawn" ? "#7284db55" : "#66489588")
    c.globalCompositeOperation = "multiply"
    c.fillStyle = wash
    c.fillRect(0, 0, w, h)
  }
  c.restore()
}

export function nightLights(
  c: CanvasRenderingContext2D,
  t: number,
  dark: boolean,
  opacity: number,
) {
  const w = c.canvas.width,
    h = c.canvas.height
  c.save()
  c.resetTransform()
  c.globalCompositeOperation = dark ? "multiply" : "lighter"
  for (let i = 1; i <= 90; i++) {
    const x = (i * 0.618034) % 1
    const y = 0.035 + ((i * 0.37137) % 1) * 0.34
    const skyline = 0.39 - Math.abs(x - 0.52) * 0.6
    if (y > skyline) continue
    c.globalAlpha = opacity * (0.58 + 0.36 * Math.sin(t * 3 + i))
    c.fillStyle = dark ? "#000923" : "#fff6dc"
    c.beginPath()
    c.arc(x * w, y * h, 0.75 + (i % 4) * 0.24, 0, Math.PI * 2)
    c.fill()
  }
  const windows = [
    [0.105, 0.593],
    [0.15, 0.595],
    [0.184, 0.605],
    [0.218, 0.56],
    [0.239, 0.557],
    [0.275, 0.61],
    [0.194, 0.535],
  ]
  for (const [i, [x, y]] of windows.entries()) {
    c.globalAlpha = opacity * Math.min(1, Math.max(0, t * 2.5 - i * 0.34))
    const glow = c.createRadialGradient(x * w, y * h, 0, x * w, y * h, 8)
    glow.addColorStop(0, dark ? "#00257d" : "#ffda82")
    glow.addColorStop(1, dark ? "#00257d00" : "#ff903000")
    c.fillStyle = glow
    c.fillRect(x * w - 8, y * h - 8, 16, 16)
    c.fillStyle = dark ? "#000d40" : "#fff2bf"
    c.fillRect(x * w - 1.5, y * h - 2, 3, 4)
  }
  c.restore()
}
