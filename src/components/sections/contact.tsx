import { useLanguage } from "@/components/providers/language-provider"
import ContactForm from "../contact-form"

const Contact = () => {
  const { copy } = useLanguage()

  return (
    <section id="contact">
      <div>
        <h2>{copy.contact_me.title}</h2>
        <p className="mb-4 text-muted-foreground">{copy.contact_me.description}</p>
        <ContactForm />
      </div>
    </section>
  )
}

export default Contact
