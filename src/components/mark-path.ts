export type Vertex = readonly [number, number]
export const baseline = 24
export const dot = { cx: 39.8, cy: 21.2, r: 2.8 }

// The heel and the outer edge meet on a shared tangent on both wings.
const left: Vertex[] = [
  [-13, -21],
  [-5.45, -21],
  [-1.95, -12.6],
  [0.6, -6.48],
  [3.22, -12.04],
  [6.1, -5.76],
  [6.1, -5.76],
  [3.4, 0],
  [-2, 0],
  [-4, -4.6],
  [-9, -16.1],
  [9, -21],
  [14.5, -21],
  [11.65, -15.2],
]

const right: Vertex[] = [
  [13.8, -22.85],
  [5.72, -22.1],
  [2, -12.85],
  [-0.6, -6.48],
  [-4, -15],
  [-6.4, -21],
  [-13.52, -21],
  [-3.4, 0],
  [2, 0],
  [4, -4.6],
  [9, -16.1],
]

export const wings = [
  { x: 13, outline: left },
  { x: 27, outline: right },
]

// The negative space between these contours forms the paper bird.
const tail: Vertex[] = [
  [-5.9, -13.12],
  [-0.42, -8.93],
]
const beak: Vertex[] = [
  [-10.16, -14.04],
  [-7.47, -16.03],
  [-5.32, -13.7],
  [-7.45, -14.1],
  [-8.9, -11.42],
]

// At menu size, open the counter and exaggerate the beak and tail slightly.
const smallTail: Vertex[] = [
  [-6.3, -13.32],
  [-0.45, -8.65],
]
const smallBeak: Vertex[] = [
  [-10.3, -14.35],
  [-7.5, -16.5],
  [-4.95, -13.35],
  [-7.32, -13.8],
  [-8.8, -11.15],
]
export const menuDot = { cx: 39.85, cy: 21, r: 3 }

export function pathData(points: readonly Vertex[], open = 0, size: "master" | "menu" = "master") {
  const p = points.map(([x, y]) => x + " " + y)
  const leftWing = points.length === left.length
  const contours = size === "menu" ? [smallTail, smallBeak] : [tail, beak]
  const contour = contours[leftWing ? 0 : 1]
  const [cx, cy] = points[leftWing ? 2 : 6]
  const detail =
    open === 1
      ? ""
      : contour.map(([x, y]) => `L${x + (cx - x) * open} ${y + (cy - y) * open}`).join("")
  const tip = leftWing ? `M${p[11]}L${p[12]}L${p[13]}Z` : ""
  return `M${p[0]}Q${p[1]} ${p[2]}${leftWing ? detail : ""}L${p[3]}L${p[4]}Q${p[5]} ${p[6]}${leftWing ? "" : detail}L${p[7]}Q${p[8]} ${p[9]}Q${p[10]} ${p[0]}Z${tip}`
}
