import { whatsappHref } from "@/lib/entity-info";

// Floating WhatsApp button (spec §5, Africa site). Plain link to wa.me: no third-party
// script, no cookie. Rendered only when a number is configured in Entity settings.
export function WhatsAppButton({ number, label, text }: { number: string; label: string; text: string }) {
  return (
    <a className="whatsapp-fab" href={whatsappHref(number, text)} target="_blank" rel="noopener noreferrer" aria-label={label}>
      <svg
        width="28"
        height="28"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M3.5 20.5l1.3-4A8.5 8.5 0 1 1 8 19.6z" />
        <path d="M9 9.2c.2 2.3 2.4 4.6 4.8 4.9l1-1.1 1.9.8c-.2 1.2-1.1 1.9-2.3 1.9C11 15.7 8.3 13 8.3 9.6c0-1.2.7-2.1 1.9-2.3l.8 1.9z" />
      </svg>
      <span className="whatsapp-label">WhatsApp</span>
    </a>
  );
}
