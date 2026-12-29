import { createFileRoute } from "@tanstack/react-router"
import AboutMe from "@/components/sections/about-me"
import Activity from "@/components/sections/activity"
import Contact from "@/components/sections/contact"
import Hero from "@/components/sections/hero"
import Projects from "@/components/sections/projects"
import Skills from "@/components/sections/skills"

export const Route = createFileRoute("/")({
  component: HomeComponent,
})

function HomeComponent() {
  return (
    <>
      <Hero />
      <Projects />
      <AboutMe />
      <Skills />
      <Activity />
      <Contact />
      <footer>
        <span>© {new Date().getFullYear()} Valentín Vera</span>
      </footer>
    </>
  )
}
