import { Link } from "@tanstack/react-router"
import { useLanguage } from "@/components/providers/language-provider"
import { ArrowRight } from "@/icons/arrow-right"

const NotFound = () => {
  const { copy } = useLanguage()

  return (
    <div className="flex flex-col items-center justify-center ml:pt-34 pt-22 text-center">
      <h2 className="font-bold text-9xl">404</h2>
      <p className="text-lg text-muted-foreground">{copy.errors.not_found.message}</p>
      <p className="mb-4 text-lg">{copy.errors.not_found.error}</p>
      <Link
        to="/"
        className="group inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-foreground px-3 py-2 text-background hover:bg-primary/90"
        aria-label={copy.errors.not_found.call_to_action}
      >
        <ArrowRight
          size={16}
          className="size-4 rotate-180 transition-transform group-hover:-translate-x-0.5"
        />
        <span>{copy.errors.not_found.call_to_action}</span>
      </Link>
    </div>
  )
}

export default NotFound
