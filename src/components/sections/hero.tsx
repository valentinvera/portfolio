import Landscape from "../landscape"
import { Download, Mail } from "lucide-react"
import { NavBarData } from "@/data/navbar"
import { useLanguage } from "../providers/language-provider"

export default function Hero() {
  const { language } = useLanguage()
  const es = language === "es"
  const cv = NavBarData.cv.files[language]
  return (
    <header>
      <Landscape />
      <h1>Valentín Vera.</h1>
      <p>
        {es ? (
          <>
            <strong>Desarrollador full stack</strong> de Argentina. Diseño y construyo productos
            digitales que simplifican el trabajo de las personas.
          </>
        ) : (
          <>
            <strong>Full-stack developer</strong> from Argentina. I design and build digital
            products that make everyday work simpler.
          </>
        )}
      </p>
      <div className="links">
        <a href="#contact">
          <Mail size={17} />
          {es ? "Escribime" : "Email me"}
        </a>
        {Object.values(NavBarData.contact.social).map(({ name, url, icon: Icon }) => (
          <a aria-label={name} key={name} href={url} target="_blank" rel="noreferrer">
            <Icon className="size-4" size={16} />
            {name}
          </a>
        ))}
        <a href={cv.url} download={cv.filename}>
          <Download size={16} />
          {es ? "CV" : "Resume"}
        </a>
      </div>
    </header>
  )
}
