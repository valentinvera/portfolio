import { useLanguage } from "@/components/providers/language-provider"
import { projects } from "@/data/projects"
import ProjectCard from "../project-card"

export default function Projects() {
  const { copy } = useLanguage()
  return (
    <section id="projects">
      <h2>{copy.projects.title}</h2>
      {projects.map(project => (
        <ProjectCard key={project.title} {...project} />
      ))}
    </section>
  )
}
