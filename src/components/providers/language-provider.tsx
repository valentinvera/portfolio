import React, { createContext, useContext, useLayoutEffect, useState } from "react"
import { messages } from "@/i18n"

type Language = "en" | "es"

interface LanguageContextType {
  language: Language
  copy: typeof messages.en
  toggleLanguage: () => void
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined)

export const LanguageProvider = ({ children }: { children: React.ReactNode }) => {
  const [language, setLanguage] = useState<Language>("en")

  useLayoutEffect(() => {
    if (localStorage.getItem("language") === "es") setLanguage("es")
  }, [])

  const toggleLanguage = () => {
    const newLang = language === "es" ? "en" : "es"
    setLanguage(newLang)
    localStorage.setItem("language", newLang)
  }

  useLayoutEffect(() => {
    document.documentElement.lang = language
  }, [language])

  return (
    <LanguageContext.Provider value={{ language, toggleLanguage, copy: messages[language] }}>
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
