import { INVESTIGATIONS } from "@/data/investigations";

/** Home sections in display order. Feeds the site nav and the search dialog. */
export const SECTIONS = [
  {
    id: "about",
    navLabel: "Sobre mí",
    description: "Quién soy y qué busco",
  },
  {
    id: "ti-pot",
    navLabel: "ti-pot",
    description: "Honeypot propio con tráfico real de internet",
  },
  {
    id: "investigaciones",
    navLabel: "Investigaciones",
    description: `${INVESTIGATIONS.length} writeups de CyberDefenders y Blue Team Labs Online con análisis forense`,
  },
  {
    id: "proyectos",
    navLabel: "Scripts",
    description: "BlueTeam-Scripts, con un detector para probar, y TimelineDrawer",
  },
  {
    id: "formacion",
    navLabel: "Formación",
    description: "Certificaciones, cursos y herramientas",
  },
  {
    id: "contacto",
    navLabel: "Contacto",
    description: "LinkedIn, correo, GitHub y CV",
  },
] as const;

export type SectionId = (typeof SECTIONS)[number]["id"];
