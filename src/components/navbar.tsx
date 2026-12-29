import { Moon, Sun } from "lucide-react"
import { useLanguage } from "@/components/providers/language-provider"
import Monogram from "./monogram"
import { useTheme } from "./providers/theme-provider"

export default function NavBar() {
  const { copy, language, toggleLanguage } = useLanguage()
  const { setTheme } = useTheme()
  return (
    <nav id="top">
      <Monogram />
      <a href="/#projects">
        <span>{copy.projects.title}</span>
      </a>
      <a href="/#about">
        <span>{language === "es" ? "Sobre mí" : "About"}</span>
      </a>
      <a href="/#contact">
        <span>{language === "es" ? "Contacto" : "Contact"}</span>
      </a>
      <div className="tools">
        <button
          type="button"
          onClick={toggleLanguage}
          aria-label={language === "en" ? "Cambiar a español" : "Switch to English"}
        >
          {language === "en" ? "ES" : "EN"}
        </button>
        <button
          type="button"
          aria-label={copy.navbar.theme_toggle.label}
          onClick={() =>
            setTheme(document.documentElement.classList.contains("dark") ? "light" : "dark")
          }
        >
          <Moon size={18} className="dark:hidden" />
          <Sun size={18} className="hidden dark:block" />
        </button>
      </div>
    </nav>
  )
}
