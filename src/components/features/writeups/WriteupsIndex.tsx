import { INVESTIGATIONS } from "@/data/investigations";
import { ProofList } from "@/components/features/writeups/ProofList";

/** Every published writeup, as a page of corrected proofs. */
export function WriteupsIndex() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 md:px-10 md:py-12">
      <header className="flex flex-col gap-6 pb-8 pt-4 md:pt-8 lg:flex-row lg:items-end lg:justify-between lg:pb-12">
        <h1 className="font-display text-5xl font-bold leading-[0.9] tracking-[-0.04em] text-foreground md:text-7xl lg:text-8xl">
          Writeups
        </h1>
        <p className="max-w-[38ch] text-lg leading-relaxed text-pretty text-[var(--muted-foreground)]">
          {INVESTIGATIONS.length} casos corregidos: lo que parecían y lo que encontré al investigar.
        </p>
      </header>
      <ProofList />
    </div>
  );
}
