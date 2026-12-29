// Coordinates in the 1086 × 362 engraving. Keep the printed sails and hull.
const mast = 802
const waterline = 284

export function prepareLake(source: ImageData) {
  const lake = new ImageData(new Uint8ClampedArray(source.data), source.width, source.height)
  const boat = document.createElement("canvas")
  boat.width = 36
  boat.height = 52
  const ctx = boat.getContext("2d")!
  const sprite = ctx.createImageData(36, 52)
  // Fill the original berth with adjacent water, preserving each horizontal ripple.
  for (let y = 234; y < 342; y++) {
    for (let x = 783; x <= 820; x++) {
      const i = (y * source.width + x) * 4
      if (y < 286 && x < 819) {
        const j = ((y - 234) * 36 + x - 783) * 4
        const ink = source.data[i]
        sprite.data[j] = 19 + ink * 0.91
        sprite.data[j + 1] = 48 + ink * 0.81
        sprite.data[j + 2] = 62 + ink * 0.76
        sprite.data[j + 3] = 255
      }
      const radius =
        y < 278 ? 2 + (y - 234) * 0.36 : y < 285 ? 19 : Math.max(5, 16 - (y - 285) * 0.28)
      const mix = Math.min(1, Math.max(0, (radius - Math.abs(x - mast)) / 2))
      for (let c = i; c < i + 3; c++) {
        lake.data[c] += (source.data[c - 42 * 4] - source.data[c]) * mix
      }
    }
  }
  ctx.putImageData(sprite, 0, 0)
  ctx.globalCompositeOperation = "destination-in"
  ctx.fill(new Path2D("M19 1L32 44L19 43V45H34L30 50H7L2 45H18V43L4 45L18 10Z"))
  return { lake, boat }
}

export function sail(
  ctx: CanvasRenderingContext2D,
  boat: HTMLCanvasElement,
  t: number,
  night: boolean,
  opacity: number,
  dark: boolean,
) {
  const distance = 30 * (t - 0.52 * (1 - Math.exp(-t / 0.52)))
  const x = mast - distance
  const y = waterline + 0.85 * Math.sin(t * 4) + distance * 0.035
  ctx.save()
  ctx.translate(x, y)
  ctx.lineWidth = 0.8
  for (let i = 0; i < 3; i++) {
    const length = Math.min(distance, 44) * (1 - i * 0.22)
    ctx.globalAlpha = opacity * (0.5 - i * 0.1)
    ctx.strokeStyle = night ? (dark ? "#673618" : "#98c9e7") : dark ? "#000" : "#fff"
    ctx.beginPath()
    ctx.moveTo(10, -1)
    ctx.quadraticCurveTo(18, i, 10 + length, length * 0.12 - 2 * i)
    ctx.stroke()
  }
  // Break the reflected sails into narrow, independently moving ripples.
  ctx.globalAlpha = opacity * (night ? 0.19 : 0.24)
  for (let i = 0; i < 16; i++) {
    const dx = 2.4 * Math.sin(i * 2.7 + t * 4)
    ctx.drawImage(boat, 0, 48 - i * 3, 36, 3, dx - 19, i * 1.6, 36, 1)
  }
  ctx.globalAlpha = opacity * (night ? 0.85 : 1)
  ctx.rotate(Math.sin(t * 3.5) * 0.034)

  ctx.drawImage(boat, -19, -50)
  ctx.restore()
}
