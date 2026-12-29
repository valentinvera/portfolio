import { useLanguage } from "@/components/providers/language-provider"

export default function AboutMe() {
  const { copy } = useLanguage()
  return (
    <section id="about">
      <h2>{copy.about_me.title}</h2>
      <p>{copy.about_me.paragraph}</p>
      <p>{copy.about_me.sub_paragraph}</p>
    </section>
  )
}
