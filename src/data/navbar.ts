import { Github } from "@/icons/github"
import { Linkedin } from "@/icons/linkedin"
import { XTwitter } from "@/icons/x-twitter"

export const NavBarData = {
  contact: {
    social: {
      GitHub: {
        name: "GitHub",
        url: "https://github.com/valentinvera",
        icon: Github,
        navbar: true,
      },
      LinkedIn: {
        name: "LinkedIn",
        url: "https://www.linkedin.com/in/valentinvera",
        icon: Linkedin,
        navbar: true,
      },
      X: {
        name: "X",
        url: "https://x.com/vvalentinvera",
        icon: XTwitter,
        navbar: true,
      },
    },
  },
  cv: {
    name: "CV",
    files: {
      en: {
        url: "/static/CV EN - Valentín Vera.pdf",
        filename: "CV EN - Valentín Vera.pdf",
      },
      es: {
        url: "/static/CV - Valentín Vera.pdf",
        filename: "CV - Valentín Vera.pdf",
      },
    },
  },
}
