import { useEffect, useRef } from "react"
import { useLanguage } from "@/components/providers/language-provider"
import { SkillsData } from "@/data/skills"
import { startSkills } from "./skill-motion"
import "./skills.css"

export default function Skills() {
  const { copy } = useLanguage()
  const field = useRef<HTMLDivElement>(null)
  useEffect(() => startSkills(field.current!), [])
  return (
    <section>
      <h2>{copy.skills.title}</h2>
      <div ref={field} className="tags skill-field">
        <canvas aria-hidden="true" />
        <div className="sr-only" role="status" />
        {SkillsData.map(label => (
          <button type="button" key={label} aria-pressed="false">
            <span>{label}</span>
          </button>
        ))}
      </div>
    </section>
  )
}
