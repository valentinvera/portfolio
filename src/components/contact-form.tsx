import { type FormEvent, useEffect, useState } from "react"
import { useEmail } from "@/hooks/useEmail"
import { Check } from "@/icons/check"
import { LoaderCircle } from "@/icons/loader"
import { Send } from "@/icons/send"
import { type ContactField, contactFields, fieldError } from "@/schemas/contact-form"
import PaperFlight from "./paper-flight"
import { useLanguage } from "./providers/language-provider"

type Errors = Partial<Record<ContactField, ReturnType<typeof fieldError>>>
const limits = { name: 80, email: 254, message: 5000 }

export default function ContactForm() {
  const { sendEmail } = useEmail()
  const { copy } = useLanguage()
  const text = copy.contact_me.form
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle")
  const [errors, setErrors] = useState<Errors>({})

  useEffect(() => {
    if (status !== "sent") return
    const timer = window.setTimeout(() => setStatus("idle"), 3500)
    return () => window.clearTimeout(timer)
  }, [status])

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (status !== "idle") return
    const form = event.currentTarget
    const data = new FormData(form)
    const values = {
      name: String(data.get("name")),
      email: String(data.get("email")),
      message: String(data.get("message")),
    }
    const issues: Errors = {}
    for (const key of contactFields) issues[key] = fieldError(key, values[key])
    setErrors(issues)
    const first = contactFields.find(key => issues[key])
    if (first) {
      form.querySelector<HTMLElement>(`[name="${first}"]`)?.focus()
      return
    }
    setStatus("sending")
    const result = await sendEmail(values)
    if (result?.success) {
      form.reset()
      setStatus("sent")
    } else {
      setStatus("idle")
      alert(text.send_error)
    }
  }
  function field(key: ContactField) {
    const error = errors[key]
    const id = "contact-" + key
    const Tag = key === "message" ? "textarea" : "input"
    return (
      <div className="flex w-full flex-col gap-0.5 space-y-2">
        <label htmlFor={id} className="font-medium text-sm leading-none">
          {text.labels[key]}
        </label>
        <Tag
          id={id}
          name={key}
          type={key === "email" ? "email" : undefined}
          autoComplete={key === "message" ? undefined : key}
          className="w-full border shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
          maxLength={limits[key]}
          required
          placeholder={text.placeholders[key]}
          aria-invalid={!!error}
          aria-describedby={error ? id + "-error" : undefined}
          onChange={e => {
            if (errors[key] !== undefined)
              setErrors({ ...errors, [key]: fieldError(key, e.currentTarget.value) })
          }}
        />
        {error && (
          <p role="alert" id={id + "-error"} className="font-medium text-[0.8rem]">
            {text.errors[error]}
          </p>
        )}
      </div>
    )
  }
  return (
    <>
      <form method="post" noValidate onSubmit={onSubmit} className="space-y-4">
        <div className="flex flex-col gap-4 sm:flex-row">
          {field("name")}
          {field("email")}
        </div>
        {field("message")}
        <button
          type="submit"
          aria-label={text.call_to_action}
          className="group flex items-center justify-center gap-2 bg-primary font-medium text-primary-foreground text-sm shadow hover:bg-primary/90 disabled:opacity-50"
          disabled={status !== "idle"}
        >
          {status === "sending" ? (
            <LoaderCircle size={16} className="size-4 animate-spin" />
          ) : status === "sent" ? (
            <Check size={16} className="size-4" />
          ) : (
            <>
              <span>{text.call_to_action}</span>
              <Send
                size={16}
                className="size-4 transition-transform duration-200 group-hover:translate-x-0.5"
              />
            </>
          )}
        </button>
      </form>
      {status === "sent" && <PaperFlight />}
    </>
  )
}
