import geistUrl from "@fontsource-variable/geist/files/geist-latin-wght-normal.woff2?url"
import { createRootRoute, HeadContent, Outlet, Scripts } from "@tanstack/react-router"
import NavBar from "@/components/navbar"
import NotFound from "@/components/not-found"
import { LanguageProvider } from "@/components/providers/language-provider"
import { ThemeProvider } from "@/components/providers/theme-provider"
import appCss from "../styles/globals.css?url"

const title = "Valentín Vera | Full Stack Developer"

const description =
  "Full stack developer from Argentina. I design and build digital products that make everyday work simpler."
const socialImage = "https://valentinvera.dev/static/valentin-vera-inversion.png"
const socialImageAlt =
  "Valentín Vera, Full Stack Developer. A flock of paper birds forms the VV monogram above a sailboat between two mirrored mountain ranges in Bariloche."

const themeScript = `
  try {
    const storedTheme = localStorage.getItem("vite-ui-theme") || "light";
    const theme = storedTheme === "system"
      ? (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light")
      : storedTheme;
    document.documentElement.classList.add(theme);
  } catch {
    document.documentElement.classList.add("light");
  }
`

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1.0" },
      { title },
      {
        name: "description",
        content: description,
      },
      {
        name: "keywords",
        content:
          "Valentin Vera, full stack developer, web developer, backend, React, TypeScript, Nest, Vite, web development, programmer, freelancer, freelance developer, portfolio",
      },
      { name: "author", content: "Valentin Vera" },
      { name: "robots", content: "index, follow" },
      { property: "og:title", content: title },
      {
        property: "og:description",
        content: description,
      },
      {
        property: "og:image",
        content: socialImage,
      },
      { property: "og:image:type", content: "image/png" },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      { property: "og:image:alt", content: socialImageAlt },
      { property: "og:site_name", content: "Valentín Vera" },
      { property: "og:url", content: "https://valentinvera.dev/" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: title },
      {
        name: "twitter:description",
        content: description,
      },
      {
        name: "twitter:image",
        content: socialImage,
      },
      { name: "twitter:image:alt", content: socialImageAlt },
      { name: "twitter:creator", content: "@vvalentinvera" },
    ],
    links: [
      {
        rel: "preload",
        as: "font",
        type: "font/woff2",
        crossOrigin: "anonymous",
        href: geistUrl,
      },
      { rel: "stylesheet", href: appCss },
      { rel: "icon", type: "image/svg+xml", href: "/static/favicon.svg?v=8" },
    ],
  }),
  component: RootComponent,
  notFoundComponent: NotFound,
  shellComponent: RootDocument,
})

function RootComponent() {
  return (
    <ThemeProvider defaultTheme="light" storageKey="vite-ui-theme">
      <LanguageProvider>
        <div id="root">
          <main>
            <NavBar />
            <Outlet />
          </main>
        </div>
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
