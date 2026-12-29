import { ArrowUpRight, Plus } from "lucide-react"
import { useId, useState } from "react"
import { useLanguage } from "@/components/providers/language-provider"
import type { projects } from "@/data/projects"
import SiftlaneMark from "./siftlane-mark"

export default function ProjectCard({
  imgUrl,
  title,
  tags,
  url,
  social,
}: (typeof projects)[number]) {
  const { copy } = useLanguage()
  const [open, setOpen] = useState(false)
  const id = useId()
  const label = open ? copy.projects.see_less : copy.projects.see_more
  return (
    <article>
      <a className="project" href={url} target="_blank" rel="noreferrer">
        <SiftlaneMark src={imgUrl} />
        <div>
          <h3>
            {title}
            <ArrowUpRight size={16} />
          </h3>
          <p>{copy.projects.items[title].summary}</p>
        </div>
      </a>
      <button
        type="button"
        className="more"
        aria-expanded={open}
        aria-controls={id}
        aria-label={label + " · " + title}
        title={label}
        onClick={() => setOpen(!open)}
      >
        <Plus size={19} />
      </button>
      <div id={id} className="panel" inert={!open}>
        <div>
          <div className="project-info">
            <p>{copy.projects.items[title].description}</p>
            <div className="tags">
              {tags.map(tag => (
                <span key={tag}>{tag}</span>
              ))}
            </div>
            <a href={social} target="_blank" rel="noreferrer">
              {copy.projects.follow} <ArrowUpRight size={15} />
            </a>
          </div>
        </div>
      </div>
    </article>
  )
}
