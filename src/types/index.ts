export type ScriptProject = {
  title: string;
  description: string;
  /** External repository URL. */
  href: string;
  /** Script that the site runs live. */
  detector: { name: string; href: string };
  scripts: ScriptAnswer[];
};

/** A picture in `.webp`. The ones of the timeline are also in `.svg`, where they move. */
export type TimelineImage = { src: string; width: number; height: number };

export type TimelineProject = {
  title: string;
  heading: string;
  description: string;
  /** External repository URL. */
  href: string;
  /** Slug of the writeup of the case in the images. */
  writeup: string;
  /** How long the moving version takes. */
  seconds: number;
  /** The questions of a case in the editor. The portrait one is a part of the other. */
  editor: { landscape: TimelineImage; portrait: TimelineImage; alt: string };
  /** What the images of the timeline show. */
  timeline: string;
  images: { landscape: TimelineImage; portrait: TimelineImage };
  alt: string;
};

/** A script as the answer to a question of an investigation. */
export type ScriptAnswer = {
  question: string;
  name: string;
  /** What the script does to answer. */
  answer: string;
  /** An example from the usage notes of the script. */
  command: string;
  /** Fields of the output, with the words of the script. */
  output: string[];
  href: string;
};

/** A sentence corrected like a printer's proof: what the case seemed, and what it was. */
export type Proof = {
  before: string;
  /** Words that are struck out. Without them, `right` is inserted, with its own space or comma. */
  wrong?: string;
  right: string;
  after: string;
};

export type Investigation = {
  id: string;
  /** URL-safe kebab-case identifier used in /writeups/<slug>. */
  slug: string;
  title: string;
  platform: string;
  summary: string;
  categories: string[];
  /** Its entry in the writeups index. */
  proof: Proof;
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
  note?: string;
  logo?: string;
  /** Main color of the badge, for its animation. */
  tint?: string;
  /** Exam review, if there is one. It has its own page. */
  review?: CertificateReviewId;
};

/** A headed block of paragraphs inside an exam review. */
export type ReviewSection = {
  heading: string;
  paragraphs: string[];
};

/** Identifies an exam review: it is the slug of /certificaciones/<slug>. */
export type CertificateReviewId = "sal1" | "security-plus";

/** Personal review of a passed exam. */
export type ExamReview = {
  slug: CertificateReviewId;
  score: number;
  /** Ends of the scale of the exam, and the lowest score that passes. */
  minScore: number;
  passScore: number;
  maxScore: number;
  /** Time used, as the exam reported it. */
  duration: string;
  timeLimit?: string;
  certificate: CaseStudyImage;
  /** Screenshot of the result, when the platform gives one. */
  evidence?: CaseStudyImage;
  sections: ReviewSection[];
};

/** A certificate image that can be opened in the certificate modal. */
export type CertificateEntry = {
  /** Stable, URL-safe id used in the `?cert=` search param. */
  id: string;
  /** Public path of the certificate image or PDF. */
  src: string;
  title: string;
  review?: CertificateReviewId;
};

export type StackTool = {
  name: string;
  /** Where it was used: slug of a writeup, or `scripts`, `ti-pot` or `soc-l1-path`. */
  usedIn: string[];
};

export type StackGroup = {
  title: string;
  tools: StackTool[];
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
