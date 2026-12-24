import { CONTACT } from "@/data/site";
import type { ContactChannel } from "@/types";

/** Contact channels shown in the Contacto section, in display order. */
export const CONTACT_CHANNELS: ContactChannel[] = [
  {
    label: "LinkedIn",
    value: "santiagodsandili",
    href: CONTACT.linkedin,
    ariaLabel: "LinkedIn santiagodsandili (abre en pestaña nueva)",
    external: true,
  },
  {
    label: "Correo",
    value: CONTACT.email,
    href: `mailto:${CONTACT.email}`,
    ariaLabel: `Correo ${CONTACT.email}`,
    external: false,
  },
  {
    label: "GitHub",
    value: "dsandili06",
    href: CONTACT.github,
    ariaLabel: "GitHub dsandili06 (abre en pestaña nueva)",
    external: true,
  },
];
