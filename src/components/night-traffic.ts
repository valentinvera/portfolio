// World coordinates match the street photograph. All motion is in seconds.
const width = 2172
const models = [
  // Source bounds, headlight and taillight heights above the pavement.
  [19, 85, 804, 360, 157, 192],
  [854, 85, 802, 360, 155, 204],
  [28, 495, 792, 405, 173, 212],
  [839, 553, 825, 335, 159, 198],
]
// Wheel centres, then tire radius in the source sheet.
const wheels = [
  [184, 374, 685, 369, 65],
  [989, 374, 1487, 374, 66],
  [171, 828, 675, 829, 65],
  [1017, 813, 1516, 812, 66],
]
const lanes = [
  {
    y: 605,
    size: 169,
    speed: -323,
    period: 3100,
    vehicles: [
      [0, 130],
      [1, 612],
      [3, 1480],
      [0, 1840],
      [2, 2470],
    ],
  },
  {
    y: 646,
    size: 204,
    speed: -470,
    period: 3500,
    vehicles: [
      [1, 450],
      [0, 1220],
      [3, 2250],
      [1, 3010],
    ],
  },
  {
    y: 707,
    size: 268,
    speed: 540,
    period: 3800,
    vehicles: [
      [0, 225],
      [3, 1580],
      [2, 2390],
      [0, 3210],
    ],
  },
]
const coats = ["#24212b", "#a85d41", "#272e42", "#a69e8b", "#372b28", "#15131a"]
const walkers = Array.from({ length: 23 }, (_, group) => {
  const depth = ((group * 17) % 13) / 13
  const speed = (group % 2 ? -1 : 1) * (25 + depth * 17 + 6 * Math.sin(group * 5))
  return Array.from({ length: 1 + (group % 3) }, (_, i) => ({
    x: (group * 832 + Math.sin(group * 73) * 98 + i * 25 + width) % width,
    y: 548 + depth * 28 + i * 2,
    height: (35 + depth * 22) * (1 - i * 0.047),
    speed,
    phase: i * 1.16 + group * 3.3,
    coat: coats[(group + i * 2) % coats.length],
  }))
})
  .flat()
  .sort((a, b) => a.y - b.y)
type Context = CanvasRenderingContext2D
function light(
  c: Context,
  x: number,
  y: number,
  rx: number,
  ry: number,
  color: string,
  alpha: number,
) {
  c.save()
  c.translate(x, y)
  c.scale(rx, ry)
  const gradient = c.createRadialGradient(0, 0, 0, 0, 0, 1)
  gradient.addColorStop(0, color)
  gradient.addColorStop(1, color + "00")
  c.globalAlpha = alpha
  c.fillStyle = gradient
  c.fillRect(-1, -1, 2, 2)
  c.restore()
}
function walk(c: Context, p: (typeof walkers)[number], t: number) {
  const x = ((((p.x + p.speed * t + 2250) % 2250) + 2250) % 2250) - 39
  const a = t * (5.3 + Math.sin(p.phase) * 0.65) + p.phase
  c.save()
  c.translate(x, p.y)
  const s = p.height / 60
  c.scale(Math.sign(p.speed) * s, s)
  light(c, 0, 0, 18, 3, "#100b12", 0.7)
  c.translate(0, Math.cos(a * 2) * 0.7)
  c.lineCap = "round"
  function limb(
    x: number,
    y: number,
    kx: number,
    ky: number,
    fx: number,
    fy: number,
    size: number,
    color: string,
  ) {
    c.beginPath()
    c.moveTo(x, y)
    c.lineTo(kx, ky)
    c.lineTo(fx, fy)
    c.lineWidth = size
    c.strokeStyle = color
    c.stroke()
  }
  for (const side of [-1, 1]) {
    const stride = Math.sin(a) * side
    const bend = Math.max(0, Math.cos(a) * side)
    const foot = stride * 11
    limb(0, -29, stride * 6 + bend * 6, -15, foot, -2 - bend * 6, 4.7, "#191927")
    limb(foot, -2 - bend * 6, foot + 2, -2 - bend * 6, foot + 4, -2 - bend * 6, 2.8, "#14111a")
  }
  limb(0, -30, 0, -39, 1, -46, 12, p.coat)
  limb(-3, -46, -3 - Math.sin(a) * 6, -37, -1 - Math.sin(a) * 9, -29, 3.8, "#211e23")
  limb(1, -51, 2, -54, 2, -56, 7.8, "#af765c")
  limb(0, -52, 0, -56, 2, -57, 7.4, "#201820")
  limb(-4, -48, -3, -49, -2, -50, 1.3, "#ffcf91")
  c.restore()
}
function drive(
  c: Context,
  sheet: HTMLImageElement,
  model: number,
  x: number,
  y: number,
  size: number,
  speed: number,
  time: number,
) {
  const [sx, sy, sw, sh, head, tail] = models[model]
  const h = (size * sh) / sw
  c.save()
  c.translate(x, y)
  c.scale(Math.sign(speed), 1)
  light(c, 0, 0, size * 0.58, 11, "#010107", 1)
  c.save()
  c.scale(1, -0.64)
  c.globalAlpha = 0.21
  c.drawImage(sheet, sx, sy, sw, sh, -size / 2, -h, size, h)
  c.restore()
  c.drawImage(sheet, sx, sy, sw, sh, -size / 2, -h, size, h)
  const [bx, by, fx, fy, radius] = wheels[model]
  const ratio = size / sw
  for (const [wx, wy] of [
    [bx, by],
    [fx, fy],
  ]) {
    c.save()
    c.translate((wx - sx) * ratio - size / 2, (wy - sy) * ratio - h)
    c.scale(ratio, ratio)
    c.rotate((time * Math.abs(speed)) / (radius * ratio))
    c.beginPath()
    c.arc(0, 0, radius * 0.81, 0, Math.PI * 2)
    c.clip()
    c.drawImage(
      sheet,
      wx - radius,
      wy - radius,
      2 * radius,
      2 * radius,
      -radius,
      -radius,
      2 * radius,
      2 * radius,
    )
    c.restore()
  }
  c.globalCompositeOperation = "lighter"
  const front = size * 0.45,
    rear = -size * 0.46
  light(c, front, (-head * size) / sw, 19, 11, "#9fcbff", 0.7)
  light(c, rear, (-tail * size) / sw, 15, 10, "#ff1710", 0.72)
  light(c, front + 37, 2, 87, 9, "#a3ceff", 0.38)
  light(c, front, 27, 13, 47, "#bbddff", 0.26)
  light(c, rear, 27, 12, 48, "#ff1e12", 0.36)
  c.restore()
}

function progress(t: number) {
  const x = Math.max(0, Math.min(1, t))
  return x * x * (3 - 2 * x)
}

// Coordinates follow the stone silhouette in the 2172 × 724 night scene.
// Light the stone before drawing the traffic so passers-by remain untinted.
function illuminateObelisco(c: Context, t: number) {
  // Start after the landscape wash has reached the base.
  const painted = progress((t - 0.63) / 1.55)
  if (!painted) return
  const front = 562 - 537 * painted
  c.save()
  c.clip(new Path2D("M1088.5 25 L1104 50 L1119.5 280 L1137.5 562 L1041 562 L1056 320 L1073.5 50 Z"))
  c.beginPath()
  c.rect(1040, front, 100, 563 - front)
  c.clip()
  const bands = c.createLinearGradient(0, 25, 0, 562)
  bands.addColorStop(0, "#257aff")
  bands.addColorStop(0.28, "#509aff")
  bands.addColorStop(0.37, "#ffffff")
  bands.addColorStop(0.62, "#ffffff")
  bands.addColorStop(0.71, "#388eff")
  bands.addColorStop(1, "#187aff")
  c.globalCompositeOperation = "multiply"
  c.fillStyle = bands
  c.fillRect(1040, 25, 100, 538)
  c.globalCompositeOperation = "screen"
  const glow = c.createLinearGradient(0, 25, 0, 562)
  glow.addColorStop(0, "#469bffbd")
  glow.addColorStop(0.29, "#4498ffc0")
  glow.addColorStop(0.39, "#e0f3ff9e")
  glow.addColorStop(0.61, "#e0f3ff9e")
  glow.addColorStop(0.71, "#419cffad")
  glow.addColorStop(1, "#3895ffab")
  c.fillStyle = glow
  c.fillRect(1040, 25, 100, 538)
  if (painted < 1) light(c, 1088, front, 96, 42, "#e0f6ff", 0.85 * Math.sin(Math.PI * painted))
  c.globalCompositeOperation = "multiply"
  light(c, 1088, 293.5, 54, 49, "#ffbf19", 0.9 * progress((t - 1.27) / 0.42))
  c.restore()
}

export function drawNight(
  c: Context,
  background: HTMLImageElement,
  cars: HTMLImageElement,
  t: number,
) {
  const scale = c.canvas.width / width
  c.setTransform(scale, 0, 0, scale, 0, 0)
  c.drawImage(background, 0, 0, width, 724)
  illuminateObelisco(c, t)
  c.save()
  c.globalCompositeOperation = "lighter"
  for (const [x, y] of [
    [925, 420],
    [1296, 415],
    [1507, 473],
    [720, 454],
    [1877, 430],
    [607, 477],
  ]) {
    light(c, x, y, 42, 38, "#ffc367", 0.15 + 0.08 * Math.sin(x + t * 3))
  }
  // Light sweep clipped to the LED sign, plus its reflection in the road.
  const sweep = (t % 4) / 4
  light(c, 526, 649, 85, 85, "#fc0e21", 0.18 * (1 + Math.sin(t * 1.57)))
  c.save()
  c.clip(new Path2D("M480 335L581 372V487L480 472Z"))
  light(c, 430 + sweep * 215, 413, 38, 128, "#ffcfb4", 0.65)
  c.restore()
  light(c, 1613, 292, 47, 51, "#62baff", 0.4 + 0.32 * Math.cos(t * 1.9))
  light(c, 1088, 42, 9, 8, "#ff6545", Math.max(0, Math.cos(t * 3)) ** 12)
  c.restore()
  for (const p of walkers) walk(c, p, t)
  for (const lane of lanes) {
    for (const [model, start] of lane.vehicles) {
      const x = ((((start + t * lane.speed + 400) % lane.period) + lane.period) % lane.period) - 400
      if (x > -lane.size && x < width + lane.size)
        drive(c, cars, model, x, lane.y, lane.size, lane.speed, t)
    }
  }
}
