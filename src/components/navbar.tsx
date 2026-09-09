import { Link } from "@tanstack/react-router"
import { useTranslation } from "react-i18next"
import { useLanguage } from "@/components/providers/language-provider"
import ThemeToggle from "@/components/theme-toggle"
import { buttonVariants } from "@/components/ui/button"
import { Dock, DockIcon } from "@/components/ui/dock"
import { Separator } from "@/components/ui/separator"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { NavBarData } from "@/data/navbar"
import { cn } from "@/lib/utils/cn"
import LanguageToggle from "./language-toggle"

const NavBar = () => {
  const { t } = useTranslation()
  const { language } = useLanguage()
  const cvFile = NavBarData.cv.files[language]

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-30 mx-auto mb-4 flex h-full max-h-14 origin-bottom">
      <div className="fixed inset-x-0 bottom-0 h-16 w-full bg-background to-transparent backdrop-blur-lg [-webkit-mask-image:linear-gradient(to_top,black,transparent)] dark:bg-background"></div>
      <Dock className="pointer-events-auto relative z-50 mx-auto flex h-full min-h-full transform-gpu items-center bg-background px-1 [box-shadow:0_0_0_1px_rgba(0,0,0,.03),0_2px_4px_rgba(0,0,0,.05),0_12px_24px_rgba(0,0,0,.05)] dark:[border:1px_solid_rgba(255,255,255,.1)] dark:[box-shadow:0_-20px_80px_-20px_#ffffff1f_inset]">
        {NavBarData.navigation.map(item => (
          <DockIcon key={item.href}>
            <Tooltip>
              <TooltipTrigger asChild>
                <Link
                  to={item.href}
                  onClick={event => {
                    if (window.location.pathname !== item.href) return

                    event.preventDefault()
                    window.scrollTo({ top: 0, behavior: "smooth" })
                  }}
                  className={cn(buttonVariants({ variant: "ghost", size: "icon" }), "size-12")}
                  aria-label={item.label}
                >
                  <item.icon size={16} className="size-4" />
                </Link>
              </TooltipTrigger>
              <TooltipContent sideOffset={10}>
                <p>{t(item.label)}</p>
              </TooltipContent>
            </Tooltip>
          </DockIcon>
        ))}
        <Separator orientation="vertical" className="h-full" />
        {Object.entries(NavBarData.contact.social)
          .filter(([_, social]) => social.navbar)
          .map(([name, social]) => (
            <DockIcon key={name}>
              <Tooltip>
                <TooltipTrigger asChild>
                  <a
                    href={social.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={cn(buttonVariants({ variant: "ghost", size: "icon" }), "size-12")}
                    aria-label={social.name}
                  >
                    <social.icon size={16} className="size-4" />
                  </a>
                </TooltipTrigger>
                <TooltipContent sideOffset={10}>
                  <p>{name}</p>
                </TooltipContent>
              </Tooltip>
            </DockIcon>
          ))}
        <Separator orientation="vertical" className="h-full py-2" />
        <DockIcon>
          <Tooltip>
            <TooltipTrigger asChild>
              <a
                href={cvFile.url}
                download={cvFile.filename}
                className={cn(buttonVariants({ variant: "ghost", size: "icon" }), "size-12")}
                aria-label={NavBarData.cv.name}
              >
                <NavBarData.cv.icon size={16} className="size-4" />
              </a>
            </TooltipTrigger>
            <TooltipContent sideOffset={10}>
              <p>{NavBarData.cv.name}</p>
            </TooltipContent>
          </Tooltip>
        </DockIcon>
        <DockIcon>
          <Tooltip>
            <TooltipTrigger asChild>
              <div>
                <ThemeToggle
                  className={cn(buttonVariants({ variant: "ghost", size: "icon" }), "size-12")}
                />
              </div>
            </TooltipTrigger>
            <TooltipContent sideOffset={10}>
              <p>{t("main.navbar.theme_toggle.label")}</p>
            </TooltipContent>
          </Tooltip>
        </DockIcon>
        <DockIcon>
          <Tooltip>
            <TooltipTrigger asChild>
              <div>
                <LanguageToggle
                  className={cn(buttonVariants({ variant: "ghost", size: "icon" }), "size-12")}
                />
              </div>
            </TooltipTrigger>
            <TooltipContent sideOffset={10}>
              <p>{t("main.navbar.language_toggle.label")}</p>
            </TooltipContent>
          </Tooltip>
        </DockIcon>
      </Dock>
    </div>
  )
}

export default NavBar
