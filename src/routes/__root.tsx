import { createRootRoute, HeadContent, Outlet, Scripts } from "@tanstack/react-router"
import NavBar from "@/components/navbar"
import NotFound from "@/components/not-found"
import { LanguageProvider } from "@/components/providers/language-provider"
import { ThemeProvider } from "@/components/providers/theme-provider"
import { TooltipProvider } from "@/components/ui/tooltip"
import appCss from "../styles/globals.css?url"
import "../i18n"

const themeScript = `
  try {
    const storedTheme = localStorage.getItem("vite-ui-theme") || "dark";
    const theme = storedTheme === "system"
      ? (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light")
      : storedTheme;
    document.documentElement.classList.add(theme);
  } catch {
    document.documentElement.classList.add("dark");
  }
`

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1.0" },
      { title: "Valentin Vera | Full Stack Developer" },
      {
        name: "description",
        content:
          "Full Stack Developer specialized in React, TypeScript and with experience in Backend using Nest. Explore my projects and contact me.",
      },
      {
        name: "keywords",
        content:
          "Valentin Vera, full stack developer, web developer, backend, React, TypeScript, Nest, Vite, web development, programmer, freelancer, freelance developer, portfolio",
      },
      { name: "author", content: "Valentin Vera" },
      { name: "robots", content: "index, follow" },
      { property: "og:title", content: "Valentin Vera | Full Stack Developer" },
      {
        property: "og:description",
        content:
          "Full Stack Developer specialized in React, TypeScript and with experience in Backend using Nest. Explore my projects and contact me.",
      },
      {
        property: "og:image",
        content: "https://valentinvera.vercel.app/static/preview.webp",
      },
      { property: "og:url", content: "https://valentinvera.vercel.app" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: "Valentin Vera | Full Stack Developer" },
      {
        name: "twitter:description",
        content:
          "Full Stack Developer specialized in React, TypeScript and with experience in Backend using Nest. Explore my projects and contact me.",
      },
      {
        name: "twitter:image",
        content: "https://valentinvera.vercel.app/static/preview.webp",
      },
      { name: "twitter:creator", content: "@vvalentinvera" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "icon", type: "image/svg+xml", href: "/static/favicon.svg" },
    ],
  }),
  component: RootComponent,
  notFoundComponent: NotFound,
  shellComponent: RootDocument,
})

function RootComponent() {
  return (
    <ThemeProvider defaultTheme="dark" storageKey="vite-ui-theme">
      <LanguageProvider>
        <TooltipProvider delayDuration={0}>
          <div id="root">
            <main>
              <NavBar />
              <Outlet />
            </main>
          </div>
        </TooltipProvider>
      </LanguageProvider>
    </ThemeProvider>
  )
}

function RootDocument({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  )
}
