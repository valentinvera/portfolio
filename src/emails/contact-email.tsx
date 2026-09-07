import {
  Body,
  Button,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Link,
  Preview,
  Section,
  Tailwind,
  Text,
} from "@react-email/components"

interface ContactEmailProps {
  name: string
  email: string
  message: string
}

export function ContactEmail({ name, email, message }: ContactEmailProps) {
  const firstName = name.trim().split(/\s+/)[0] || name

  return (
    <Html lang="es" dir="ltr" className="bg-zinc-100">
      <Head className="font-sans" />
      <Preview className="text-zinc-900">
        {`${name} te envió un mensaje desde valentinvera.dev`}
      </Preview>
      <Tailwind>
        <Body className="m-0 bg-zinc-100 px-3 py-10 font-sans text-zinc-900">
          <Container className="mx-auto max-w-[600px] overflow-hidden rounded-xl border border-zinc-200 border-solid bg-white">
            <Section className="bg-zinc-900 px-8 py-[18px]">
              <Text className="m-0 font-bold text-white text-xs leading-[18px] tracking-[1.4px]">
                VALENTINVERA.DEV
              </Text>
            </Section>

            <Section className="px-8 pt-10 pb-8">
              <Text className="mt-0 mb-[10px] font-bold text-[11px] text-zinc-500 leading-4 tracking-[1.2px]">
                NUEVO CONTACTO
              </Text>
              <Heading
                as="h1"
                className="mt-0 mb-[14px] font-semibold text-[28px] text-zinc-900 leading-[34px] tracking-[-0.6px]"
              >
                Tenés un nuevo mensaje
              </Heading>
              <Text className="mt-0 mb-7 text-[15px] text-zinc-500 leading-6">
                Alguien completó el formulario de contacto de tu portfolio. Podés responderle
                directamente desde este correo.
              </Text>

              <Section className="rounded-lg border border-zinc-200 border-solid p-5">
                <Text className="mt-0 mb-1 font-bold text-[10px] text-zinc-500 leading-[14px] tracking-[1px]">
                  NOMBRE
                </Text>
                <Text className="m-0 font-medium text-[15px] text-zinc-900 leading-[22px]">
                  {name}
                </Text>

                <Hr className="my-4 border-zinc-200 border-t-0" />

                <Text className="mt-0 mb-1 font-bold text-[10px] text-zinc-500 leading-[14px] tracking-[1px]">
                  EMAIL
                </Text>
                <Link
                  href={`mailto:${email}`}
                  className="font-medium text-[15px] text-zinc-900 leading-[22px] underline decoration-zinc-400"
                >
                  {email}
                </Link>
              </Section>

              <Text className="mt-7 mb-2 font-bold text-[10px] text-zinc-500 leading-[14px] tracking-[1px]">
                MENSAJE
              </Text>
              <Section className="rounded-lg border border-zinc-200 border-solid bg-zinc-50 px-5 py-[18px]">
                <Text className="m-0 whitespace-pre-wrap break-words text-[15px] text-zinc-700 leading-6">
                  {message}
                </Text>
              </Section>

              <Button
                href={`mailto:${email}`}
                className="mt-6 inline-block rounded-[7px] bg-zinc-900 px-5 py-3 font-semibold text-sm text-white leading-5 no-underline"
              >
                Responder a {firstName}
              </Button>

              <Hr className="mt-8 mb-5 border-zinc-200 border-t-0" />

              <Text className="m-0 text-xs text-zinc-500 leading-[19px]">
                Este mensaje fue enviado desde el formulario de contacto de{" "}
                <Link href="https://valentinvera.dev" className="text-zinc-900 underline">
                  valentinvera.dev
                </Link>
                .
              </Text>
            </Section>
          </Container>
        </Body>
      </Tailwind>
    </Html>
  )
}

ContactEmail.PreviewProps = {
  name: "Ada Lovelace",
  email: "ada@example.com",
  message:
    "Hola Valentín, vi tu portfolio y me gustaría conversar con vos sobre una oportunidad para trabajar juntos.",
} satisfies ContactEmailProps
