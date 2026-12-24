import { Download } from "lucide-react";
import { ACTION_SECONDARY_CLASS } from "@/components/ui/actionLinkStyles";
import { CONTACT } from "@/data/site";

type CvDownloadButtonProps = {
  className?: string;
};

export function CvDownloadButton({ className = "" }: CvDownloadButtonProps) {
  return (
    <a
      href={CONTACT.cv}
      download
      aria-label="Descargar CV (PDF)"
      className={`${ACTION_SECONDARY_CLASS} ${className}`}
    >
      Descargar CV
      <Download className="size-4 shrink-0" aria-hidden="true" />
    </a>
  );
}
