export type ProjectScript = {
  name: string;
  desc: string;
  lang?: "py" | "ps1" | "yara" | "sigma";
};

export type ProjectMetric = {
  label: string;
  value: string;
};

export type Project = {
  id: string;
  title: string;
  description: string;
  /** External repository URL. Omitted for private projects. */
  href?: string;
  label: string;
  tags?: string[];
  branch?: string;
  license?: string;
  visibility?: string;
  image?: string;
  metrics?: ProjectMetric[];
  scripts?: ProjectScript[];
  modulesLabel?: string;
  highlight?: string;
  inPageHref?: string;
  inPageLabel?: string;
  /** Internal route path of the case study page (e.g. /proyectos/ti-pot). */
  caseHref?: string;
  /** Renders the card as a wide, highlighted entry. */
  featured?: boolean;
};

export type Investigation = {
  id: string;
  /** URL-safe kebab-case identifier used in /writeups/<slug>. */
  slug: string;
  title: string;
  platform: string;
  summary: string;
  categories: string[];
  href: string;
  visual?: {
    src: string;
    alt: string;
    caption: string;
  };
};

export type Course = {
  n: string;
  title: string;
  org: string;
  cert?: string;
  featured?: boolean;
};

export type Certification = {
  code: string;
  title: string;
  org: string;
  year: string;
  score?: string;
  status: "OBTENIDA" | "EN PREPARACIÓN";
  badge: string;
  href?: string;
  featured?: boolean;
  note?: string;
  logo?: string;
  /** Technical exam review shown in the certificate modal, if any. */
  review?: CertificateReviewId;
};

export type AboutTabId = "triage" | "dfir" | "hunting";

/** A focus area tab in the About dossier. */
export type AboutTab = {
  id: AboutTabId;
  label: string;
  title: string;
  description: string;
  highlights: string[];
};

/** A contact channel card in the Contacto section. */
export type ContactChannel = {
  code: string;
  label: string;
  value: string;
  href: string;
  cta: string;
  ariaLabel: string;
  external: boolean;
  icon: "linkedin" | "mail" | "github";
};

export type ContactMetaItem = { k: string; v: string };

/** A credential badge shown in the Hero. `cert` must exist in the certificate catalog. */
export type HeroCredential = {
  id: string;
  name: string;
  shortName: string;
  logo: string;
  cert: string;
};

/** A headed block of paragraphs inside an exam review. */
export type ReviewSection = {
  heading: string;
  paragraphs: string[];
};

/** Identifies which exam review a certificate modal renders. */
export type CertificateReviewId = "sal1" | "security-plus";

/** A certificate image that can be opened in the certificate modal. */
export type CertificateEntry = {
  /** Stable, URL-safe id used in the `?cert=` search param. */
  id: string;
  /** Public path of the certificate image or PDF. */
  src: string;
  title: string;
  review?: CertificateReviewId;
};

export type StackGroup = { title: string; items: string[] };

/** Screenshot shown in a project case study (public path + intrinsic size). */
export type CaseStudyImage = {
  src: string;
  alt: string;
  caption: string;
  width: number;
  height: number;
};

export type CaseStudySection = {
  /** Anchor id, kebab-case. */
  id: string;
  title: string;
  /** Opening sentence that states what the section is about. */
  intro?: string;
  paragraphs?: string[];
  /** Term + explanation pairs, rendered as a definition list. */
  items?: { term: string; detail: string }[];
  /** Closing sentence shown after `items`. */
  outro?: string;
  /** Optional heading for `bullets`. */
  bulletsTitle?: string;
  bullets?: string[];
};

/** Long-form page for a project whose source is not public. */
export type CaseStudy = {
  slug: string;
  title: string;
  summary: string;
  facts: { label: string; value: string }[];
  hero: CaseStudyImage;
  /** Short capability figures shown on the home project card. */
  metrics: { label: string; value: string }[];
  sections: CaseStudySection[];
  gallery: CaseStudyImage[];
  /** Short note shown under the gallery (e.g. about demo data). */
  galleryNote: string;
};
