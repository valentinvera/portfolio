import { useServerFn } from "@tanstack/react-start"
import { sendContactEmail } from "@/functions/send-contact"

interface EmailParams {
  name: string
  email: string
  message: string
}

export const useEmail = () => {
  const sendContact = useServerFn(sendContactEmail)

  const sendEmail = async (params: EmailParams) => {
    try {
      await sendContact({ data: params })

      return { success: true }
    } catch (error) {
      console.error("Error al enviar el correo:", error)
      return { success: false }
    }
  }

  return { sendEmail }
}
