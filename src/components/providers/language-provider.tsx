import React, { createContext, useContext, useEffect, useState } from "react"
import { useTranslation } from "react-i18next"

type Language = "en" | "es"

interface LanguageContextType {
  language: Language
  toggleLanguage: () => void
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined)

export const LanguageProvider = ({ children }: { children: React.ReactNode }) => {
  const [language, setLanguage] = useState<Language>(() => {
    if (typeof window === "undefined") return "en"

    return localStorage.getItem("language") === "es" ? "es" : "en"
  })

  const { i18n } = useTranslation()

  const toggleLanguage = () => {
    const newLang = language === "es" ? "en" : "es"
    setLanguage(newLang)
    localStorage.setItem("language", newLang)
  }

  useEffect(() => {
    i18n.changeLanguage(language)
    document.documentElement.lang = language
  }, [language, i18n])

  return (
    <LanguageContext.Provider value={{ language, toggleLanguage }}>
      {children}
    </LanguageContext.Provider>
  )
}

export const useLanguage = () => {
  const context = useContext(LanguageContext)

  if (!context) {
    throw new Error("useLanguage must be used within a LanguageProvider")
  }

  return context
}
