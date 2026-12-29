// Contours follow the strata in the 2172 × 724 engraving, from the summit down.
const strata = [
  "M304 223 Q520 105 608 103 L745 34 808 40 860 25 Q1105 65 1295 176 L1420 224 1580 250 1850 397",
  "M380 248 Q510 177 606 151 L776 62 Q1000 40 1240 157 L1530 251 1835 400",
  "M419 273 Q550 213 650 180 C794 147 787 86 913 91 Q1010 38 1235 160 L1520 256 1834 405",
  "M501 315 Q625 223 727 226 C977 113 970 76 1255 181 L1510 269 1830 413",
  "M533 348 Q600 311 780 274 C985 199 1010 77 1340 210 L1565 295 1823 418",
  "M608 398 Q863 303 1041 221 Q1190 115 1490 265 L1810 422",
  "M646 440 C752 390 793 416 939 347 C1102 347 1147 190 1402 276 Q1645 331 1794 430",
  "M709 482 C925 455 991 400 1143 414 C1433 236 1534 382 1790 429",
]
export function paintPurmamarca(source: ImageData, night: boolean) {
  const layer = document.createElement("canvas")
  const { width, height, data } = source
  layer.width = width
  layer.height = height
  const ctx = layer.getContext("2d")!
  ctx.scale(width / 2172, height / 724)
  const sky = ctx.createRadialGradient(1342, 134, 15, 1342, 134, 720)
  sky.addColorStop(0, "#fff2bb")
  sky.addColorStop(0.45, night ? "#9986df" : "#94ccee")
  sky.addColorStop(1, night ? "#6e78c9" : "#78bee9")
  ctx.fillStyle = sky
  ctx.fillRect(0, 0, 2172, 724)
  const fill = (path: string, color: string) => {
    ctx.fillStyle = color
    ctx.fill(new Path2D(path))
  }
  fill(
    "M0 123L94 78 206 127 409 96 469 104 548 89 900 185 1373 210 1440 191 1515 203 1608 170 1693 193 1787 164 1890 167 2012 121 2105 91 2172 96V724H0Z",
    "#ab92b8",
  )
  const colors = night
    ? ["#c676ab", "#bc8995", "#ffd696", "#e57681", "#ae98ca", "#efd4a0", "#ce7189", "#ad92bf"]
    : ["#b8473a", "#d27852", "#ffcf89", "#ce503d", "#a87998", "#efad65", "#ae453f", "#c18b70"]
  strata.forEach((path, i) => fill(path + " L1510 535H752Z", colors[i]))
  fill(
    "M0 121L147 142 240 176 300 206 410 261 589 392 710 464 962 404 1220 483 1440 412 1652 490 1890 387 2172 143V724H0Z",
    "#cb9660",
  )
  fill(
    "M0 565L284 526 465 509 510 492 708 508 752 486 900 515 1170 495 1219 469 1262 490 1266 425 1291 400 1314 426 1321 525 1650 525 1902 545 2172 590V724H0Z",
    "#edc58a",
  )
  const green = night ? "#75d7bb" : "#438563"
  fill(
    "M160 602L169 469Q70 451 70 331L90 322Q105 425 164 438L168 401Q119 382 121 250L145 242Q139 366 173 374L192 202L215 201L196 434Q250 414 249 302L272 302Q269 462 195 465L190 607Z M316 604L325 502Q278 481 283 423L298 421Q300 472 329 481L335 353H354L349 455Q372 451 376 405H390Q387 476 347 480L342 604Z M2024 505H2065V581H2024Z",
    green,
  )
  for (const [x, y, r] of [
    [1030, 447, 136],
    [1445, 474, 110],
    [462, 479, 69],
    [653, 482, 72],
  ]) {
    ctx.save()
    ctx.translate(x, y)
    ctx.scale(1, 0.6)
    const leaves = ctx.createRadialGradient(0, 0, r * 0.28, 0, 0, r * 1.18)
    leaves.addColorStop(0, green)
    leaves.addColorStop(1, "transparent")
    ctx.fillStyle = leaves
    ctx.fillRect(-r * 1.2, -r * 1.2, r * 2.4, r * 2.4)
    ctx.restore()
  }
  const paint = ctx.getImageData(0, 0, width, height)
  for (let i = 0; i < data.length; i += 4) {
    const x = (i / 4) % width,
      y = Math.floor(i / 4 / width)
    const ink = 1 - data[i] / 255
    const sun = (x - 671) ** 2 + (y - 67) ** 2 < 13 ** 2
    const edge = Math.max(0, Math.min(1, x / 70, (width - x) / 70, y / 60, (height - y) / 92))
    const foreground = Math.max(0, Math.min(1, (y - 174) / 85))
    const wash = edge * (0.42 - 0.31 * foreground)
    for (let k = 0; k < 3; k++) {
      const tint = paint.data[i + k]
      const paper = 255 - (255 - tint) * wash
      const color = night
        ? 255 - (0.24 * wash + ink * 0.99) * tint
        : paper * (1 - ink) + ink * tint * (0.86 - 0.48 * foreground - 0.35 * ink)
      paint.data[i + k] = sun ? (night ? [5, 15, 44] : [249, 181, 44])[k] : color
    }
  }
  ctx.putImageData(paint, 0, 0)
  return layer
}
