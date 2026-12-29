import en from "./locales/en/translation.json"
import es from "./locales/es/translation.json"

export const messages = { en: en.main, es: es.main } satisfies Record<string, typeof en.main>
