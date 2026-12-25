const SUMMARY =
  "Me gusta entender qué pasa detrás de cada sistema, conectar evidencias y comprender una amenaza más allá de la alerta. Busco mi primera experiencia profesional en un SOC.";

/**
 * Canonical metadata for the portfolio.
 *
 * `index.html` carries a static copy of these values so the document is
 * correct before hydration; `src/data/__tests__/site.test.ts` asserts both
 * stay in sync.
 */
export const SITE = {
  /** Full document title, also used as the page title once hydrated. */
  title: "Santiago Daniel Sandili — Security Analyst L1 / Blue Team",
  /** Opening text of the home page. */
  opening: "Busco mi primera experiencia profesional en un SOC.",
  /** Meta description. */
  description: SUMMARY,
  /** Same text for Open Graph and Twitter cards. */
  tagline: SUMMARY,
  /** Public root URL of the deployed site. */
  url: "https://dsandili06.github.io/",
  /** Picture of the home when its link is shared. `scripts/generate-og.mjs` makes them all. */
  image: "https://dsandili06.github.io/og/portada.png",
  imageWidth: "1200",
  imageHeight: "630",
  locale: "es_AR",
  author: "Santiago Daniel Sandili",
  themeColor: "#080A0E",
  role: "Security Analyst L1 / Blue Team",
} as const;

/** Public contact channels, single source for UI components. */
export const CONTACT = {
  email: "sdsandili06@gmail.com",
  linkedin: "https://www.linkedin.com/in/santiagodsandili/",
  github: "https://github.com/dsandili06",
  /** Public CV (PDF) served from `public/`. */
  cv: "/CV_Santiago_Sandili.pdf",
} as const;
