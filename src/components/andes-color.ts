// Tint the engraved lines separately from the paper, so snow stays bright and
// the blank margins still blend into the page. Dark mode inverts the canvas.
const clamp = (n: number) => Math.min(1, Math.max(0, n))
const smooth = (n: number) => {
  const t = clamp(n)
  return t * t * (3 - 2 * t)
}
type RGB = [number, number, number]

export async function paintAndes(source: ImageData, night: boolean) {
  const { width, height, data } = source
  const layer = document.createElement("canvas")
  layer.width = width
  layer.height = height
  const ctx = layer.getContext("2d")!
  // Trace the gables in the engraving's original 2172 × 724 coordinates.
  ctx.save()
  ctx.scale(width / 2172, height / 724)
  ctx.fill(
    new Path2D(
      "M184 383L195 351H300V316H310V348L352 352L365 341H410V321H426V342L474 337L501 323L515 344L545 348L560 386L596 392V364H607V393H638L663 423V466L211 459Z",
    ),
  )
  ctx.restore()
  const lodge = ctx.getImageData(0, 0, width, height).data
  const painted = ctx.createImageData(width, height)
  const snow: RGB = night ? [160, 181, 255] : [37, 92, 163]
  const trees: RGB = night ? [84, 224, 178] : [9, 100, 65]
  const lake: RGB = night ? [61, 198, 255] : [0, 129, 162]
  const sun: RGB = night ? [255, 246, 193] : [248, 186, 40]
  const sky: RGB = night ? [69, 55, 154] : [101, 189, 248]
  const roof: RGB = night ? [245, 193, 152] : [159, 62, 44]
  // Break up the first paint so hydration and input can run between batches.
  let slice = performance.now()
  for (let row = 0; row < height; row++) {
    if (performance.now() - slice > 7) {
      await new Promise<void>(resolve => setTimeout(resolve, 0))
      slice = performance.now()
    }
    const y = row / height
    const grainShift = Math.sin(row * 0.08) * 2
    const haze = smooth((y - 0.04) * 5) * smooth((0.67 - y) * 4)
    const fade = smooth((0.945 - y) * 9)
    for (let col = 0; col < width; col++) {
      const x = col / width
      const i = (row * width + col) * 4
      const ink = 1 - data[i] / 255
      const edge = Math.min(x, 1 - x)
      const glow = Math.max(0, 1 - ((x - 0.4812) * 8) ** 2 - ((y - 0.305) * 3.4) ** 2) ** 2
      const grain = 0.92 + 0.08 * Math.sin(col * 0.055 + grainShift)
      const mist = smooth(edge * 10) * haze * grain
      const forest = Math.max(
        1 - smooth((edge - 0.062) * 30),
        smooth((y - 0.424 + Math.sin(x * 37) * 0.023) * 7),
      )
      // The peninsula on the left extends farther into the lake.
      const shore = 0.682 + 0.095 * (1 - smooth((x - 0.441) * 17))
      const water = smooth((y - shore) * 55) * smooth((edge - 0.09) * 12)
      const reflection =
        water &&
        fade &&
        water *
          fade *
          (0.32 + 0.05 * Math.sin(row * 2 + col * 0.01) + 0.05 * Math.sin(row * 0.54 + col * 0.033))
      const hotel = lodge[i + 3] > 128
      const disc = (x - 0.4812) ** 2 * 9 + (y - 0.305) ** 2 < 0.0605 ** 2
      for (let channel = 0; channel < 3; channel++) {
        const base = night ? 0 : 255
        const land = hotel ? roof[channel] : snow[channel] * (1 - forest) + trees[channel] * forest
        const pigment = land * (1 - water) + lake[channel] * water
        const wash = sky[channel] * (1 - glow) + sun[channel] * glow
        const paper =
          base + (wash - base) * mist * (hotel ? 0 : 0.47) + (lake[channel] - base) * reflection
        const shade = night ? pigment : pigment * (1 - 0.77 * ink ** 3)
        const color = disc ? sun[channel] : paper * (1 - ink) + shade * ink
        painted.data[i + channel] = night ? 255 - color : color
      }
      painted.data[i + 3] = 255
    }
  }
  ctx.putImageData(painted, 0, 0)
  // Follow the folds of the flag above the hotel. The night layer uses inverse RGB.
  ctx.save()
  ctx.scale(width / 2172, height / 724)
  ctx.fillStyle = night ? "#912c00" : "#64b9ed"
  ctx.fill(new Path2D("M486 273C507 273 514 284 532 282L533 309C512 311 506 300 486 303Z"))
  ctx.fillStyle = night ? "#040711" : "#fff"
  ctx.fill(new Path2D("M486 283C507 282 514 294 532 291L533 300C513 302 506 291 486 293Z"))
  ctx.fillStyle = night ? "#0530bb" : "#e6ae25"
  ctx.beginPath()
  ctx.arc(509, 292, 3.7, 0, 2 * Math.PI)
  ctx.fill()
  ctx.restore()
  return layer
}
