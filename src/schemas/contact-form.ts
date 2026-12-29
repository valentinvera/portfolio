import { regexes } from "zod/v4/core"

export const contactFields = ["name", "email", "message"] as const
export type ContactField = (typeof contactFields)[number]
export type ContactFormValues = Record<ContactField, string>

export function fieldError(field: ContactField, value: string) {
  const text = value.trim()
  if (field === "name" && text.length < 2) return "name_min"
  if (field === "email" && !regexes.email.test(text)) return "email_invalid"
  if (field === "message" && text.length < 10) return "message_min"
}
