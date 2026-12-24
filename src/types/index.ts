export type ScriptProject = {
  title: string;
  description: string;
  /** External repository URL. */
  href: string;
  /** Script that the site runs live. */
  detector: { name: string; href: string };
  scripts: { name: string; desc: string; href: string }[];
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
    width: number;
    height: number;
    /** Part of the screenshot with the finding, in percentages of its size. */
    evidence: { left: number; top: number; width: number; height: number };
  };
};

export type Course = {
  n: string;
  /** Completion date printed on the certificate (ISO). */
  date: string;
  /** Course length, only when the certificate states it. */
  duration?: string;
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
  /** Main color of the badge, for its animation. */
  tint?: string;
  /** Technical exam review shown in the certificate modal, if any. */
  review?: CertificateReviewId;
};

/** A contact channel in the Contacto section. */
export type ContactChannel = {
  label: string;
  value: string;
  href: string;
  ariaLabel: string;
  external: boolean;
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

export type StackGroup = {
  title: string;
  tools: string[];
};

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

/** One selectable part of the project plan: a real attack or a piece of the system. */
export type CaseStudyPlanEntry = {
  id: string;
  /** Short name on the plan. */
  label: string;
  title: string;
  intro?: string;
  paragraphs?: string[];
  items?: { term: string; detail: string }[];
  outro?: string;
  /** Pieces that light up with it. */
  path: string[];
};

/** Long-form page for a project whose source is not public. */
export type CaseStudy = {
  slug: string;
  title: string;
  summary: string;
  facts: { label: string; value: string }[];
  hero: CaseStudyImage;
  /** Findings in one line each, shown on the home page. */
  highlights: { term: string; detail: string }[];
  sections: CaseStudySection[];
  /** How the system works, piece by piece, and the real attacks that went through it. */
  plan: { title: string; findings: CaseStudyPlanEntry[]; pieces: CaseStudyPlanEntry[] };
  gallery: CaseStudyImage[];
  /** Short note shown under the gallery (e.g. about demo data). */
  galleryNote: string;
};
