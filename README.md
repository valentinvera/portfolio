<div align="center">
  <a href="https://valentinvera.vercel.app">
    <img src="public/static/readme-preview.png" alt="Valentin Vera portfolio preview">
  </a>
  <p></p>
</div>

<div align="center">
  <a href="https://valentinvera.vercel.app" target="_blank">
    Website
  </a>
  <span>&nbsp;|&nbsp;</span>
  <a href="https://github.com/valentinvera/portfolio#stack">
    Stack
  </a>
  <span>&nbsp;|&nbsp;</span>
  <a href="https://github.com/valentinvera">
    GitHub
  </a>
  <span>&nbsp;|&nbsp;</span>
  <a href="https://www.linkedin.com/in/valentinvera">
    LinkedIn
  </a>
  <span>&nbsp;|&nbsp;</span>
  <a href="https://x.com/vvalentinvera">
    X
  </a>
</div>

<p></p>

<div align="center">

![React Badge](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=000&style=flat)
![TypeScript Badge](https://img.shields.io/badge/TypeScript-7-3178C6?logo=typescript&logoColor=fff&style=flat)
![Vite Badge](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=fff&style=flat)
![Tailwind CSS Badge](https://img.shields.io/badge/Tailwind%20CSS-4-06B6D4?logo=tailwindcss&logoColor=fff&style=flat)
![Vercel Badge](https://img.shields.io/badge/Vercel-000?logo=vercel&logoColor=fff&style=flat)
![GitHub stars](https://img.shields.io/github/stars/valentinvera/portfolio)
![GitHub issues](https://img.shields.io/github/issues/valentinvera/portfolio)

</div>

## Stack

- [**React 19**](https://react.dev/) - UI library for building interactive interfaces.
- [**TypeScript**](https://www.typescriptlang.org/) - JavaScript with type safety.
- [**Vite**](https://vite.dev/) - Fast development server and production bundler.
- [**Tailwind CSS**](https://tailwindcss.com/) - Utility-first CSS framework.
- [**TanStack Router**](https://tanstack.com/router) - Type-safe routing for React applications.
- [**Motion**](https://motion.dev/) - Animation library for React interfaces.
- [**Radix UI**](https://www.radix-ui.com/) - Accessible primitives for UI components.
- [**React Hook Form**](https://react-hook-form.com/) + [**Zod**](https://zod.dev/) - Form state management and schema validation.
- [**i18next**](https://www.i18next.com/) + [**react-i18next**](https://react.i18next.com/) - Internationalization for Spanish and English content.
- [**Lucide React**](https://lucide.dev/) - Icon set used across the interface.
- [**Biome**](https://biomejs.dev/) - Formatter and linter.
- [**Bun**](https://bun.sh/) - Package manager and script runner.
- [**Vercel**](https://vercel.com/) - Deployment platform.
- [**Resend**](https://resend.com/) - Transactional email delivery for the contact form.

## Contact form

Create a local `.env.local` file, run the site with `bun run dev`, and configure the same variables
in Vercel. The contact form calls a TanStack Start Server Function, so Resend credentials remain
server-only. `RESEND_FROM_EMAIL` is optional while testing; a custom sender requires a domain verified
in Resend.
