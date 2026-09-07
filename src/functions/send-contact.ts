import { env } from "node:process"
import { createServerFn } from "@tanstack/react-start"
import { Resend } from "resend"
import { z } from "zod"
import { ContactEmail } from "@/emails/contact-email"

const contactSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email().max(254),
  message: z.string().trim().min(10).max(5000),
})

export const sendContactEmail = createServerFn({ method: "POST" })
  .validator(contactSchema)
  .handler(async ({ data }) => {
    const apiKey = env.RESEND_API_KEY
    const to = env.RESEND_TO_EMAIL
    const from = env.RESEND_FROM_EMAIL ?? "Portfolio <onboarding@resend.dev>"

    if (!apiKey || !to) {
      console.error("Missing RESEND_API_KEY or RESEND_TO_EMAIL")
      throw new Error("Email service is not configured")
    }

    const resend = new Resend(apiKey)
    const safeName = data.name.replace(/[\r\n]+/g, " ")

    let resendError: Awaited<ReturnType<typeof resend.emails.send>>["error"]

    try {
      const { error } = await resend.emails.send({
        from,
        to,
        replyTo: data.email,
        subject: `Nuevo mensaje de ${safeName} | valentinvera.dev`,
        react: ContactEmail({
          name: data.name,
          email: data.email,
          message: data.message,
        }),
        text: [
          "NUEVO MENSAJE DESDE VALENTINVERA.DEV",
          "",
          `Nombre: ${data.name}`,
          `Email: ${data.email}`,
          "",
          "MENSAJE",
          data.message,
          "",
          `Respondé directamente a este correo para contactar a ${data.name}.`,
        ].join("\n"),
      })
      resendError = error
    } catch (error) {
      console.error("Resend request failed", error)
      throw new Error("Unable to send email")
    }

    if (resendError) {
      console.error("Resend failed to send the contact email", resendError)
      throw new Error("Unable to send email")
    }

    return { success: true }
  })
