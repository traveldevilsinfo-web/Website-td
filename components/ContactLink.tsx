"use client";

import { usePathname } from "next/navigation";
import { INTL_PHONE, INTL_WHATSAPP, isIntlPath } from "@/lib/site";

type A = Omit<React.ComponentProps<"a">, "href">;

/** Call link. Pages about trips abroad show the international number instead. `*` in `label` marks where the number goes. */
export function PhoneLink({ phone, label = "*", numberClass, children, ...a }: A & { phone: string; label?: string; numberClass?: string }) {
  const p = isIntlPath(usePathname()) ? INTL_PHONE : phone;
  return <a href={`tel:${p.replace(/[^\d+]/g, "")}`} {...a}>{children}<span className={numberClass}>{label.replace("*", p)}</span></a>;
}

/** WhatsApp chat link, with the same switch. */
export function WhatsAppLink({ number, text, ...a }: A & { number: string; text: string }) {
  const n = isIntlPath(usePathname()) ? INTL_WHATSAPP : number;
  return <a href={`https://wa.me/${n}?text=${encodeURIComponent(text)}`} target="_blank" rel="noopener noreferrer" {...a} />;
}
