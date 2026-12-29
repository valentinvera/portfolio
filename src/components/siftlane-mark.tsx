import { useRef } from "react"

export default function SiftlaneMark({ src }: { src: string }) {
  const eyes = useRef<SVGGElement>(null)
  return (
    <span
      className="project-logo"
      aria-hidden="true"
      onPointerMove={e => {
        const box = e.currentTarget.getBoundingClientRect()
        const x = ((e.clientX - box.left) / box.width - 0.5) * 34
        const y = ((e.clientY - box.top) / box.height - 0.5) * 29
        eyes.current?.setAttribute("transform", `translate(${x} ${y})`)
      }}
      onPointerLeave={() => eyes.current?.removeAttribute("transform")}
    >
      <span className="mascot">
        <img src={src} alt="" />
        <svg viewBox="0 0 572 477">
          <path fill="#080808" d="M265 272L369 247L384 301L330 322L274 311Z" />
          <g ref={eyes}>
            <g className="eyes" fill="white">
              <rect
                x="284"
                y="266"
                width="22"
                height="39"
                rx="11"
                transform="rotate(-10 295 285)"
              />
              <rect
                x="349"
                y="255"
                width="22"
                height="39"
                rx="11"
                transform="rotate(-10 360 275)"
              />
            </g>
          </g>
          <path
            className="smile"
            d="M317 310Q335 330 350 301"
            stroke="white"
            strokeWidth="6"
            strokeLinecap="round"
            fill="none"
          />
        </svg>
      </span>
    </span>
  )
}
