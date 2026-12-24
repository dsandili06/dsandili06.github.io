import type { ReactNode } from "react";

type SectionProps = {
  id: string;
  title: string;
  /** One or two sentences under the title. */
  intro?: ReactNode;
  children: ReactNode;
};

export function Section({ id, title, intro, children }: SectionProps) {
  const titleId = `${id}-titulo`;
  return (
    <section id={id} aria-labelledby={titleId} className="section-rule relative py-16 md:py-24">
      <header className="mb-10 md:mb-14">
        <h2
          id={titleId}
          className="font-display text-4xl font-bold leading-none tracking-[-0.035em] text-balance text-foreground md:text-6xl"
        >
          {title}
        </h2>
        {intro && (
          <p className="mt-5 max-w-[60ch] text-lg leading-relaxed text-pretty text-[var(--muted-foreground)]">
            {intro}
          </p>
        )}
      </header>
      {children}
    </section>
  );
}
