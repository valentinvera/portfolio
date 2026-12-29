import { createFileRoute } from "@tanstack/react-router"
import { useLanguage } from "@/components/providers/language-provider"
import AboutMe from "@/components/sections/about-me"
import Contact from "@/components/sections/contact"
import Hero from "@/components/sections/hero"
import Projects from "@/components/sections/projects"
import Skills from "@/components/sections/skills"

export const Route = createFileRoute("/")({
  component: HomeComponent,
})

function HomeComponent() {
  const { language } = useLanguage()
  return (
    <>
      <Hero />
      <Projects />
      <AboutMe />
      <Skills />
      <Contact />
      <footer>
        <span>© {new Date().getFullYear()} Valentín Vera</span>
        <a href="#top">{language === "es" ? "Volver arriba" : "Back to top"} ↑</a>
      </footer>
    </>
  )
}
