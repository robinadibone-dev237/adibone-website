import type { ServiceIcon } from "@/lib/navigation";

// Line icons, 2px stroke, rounded ends (brand guide §6). They inherit the text colour.
const paths: Record<ServiceIcon, React.ReactNode> = {
  ai: (
    <>
      <rect x="7" y="7" width="10" height="10" rx="2" />
      <path d="M10 3v4M14 3v4M10 17v4M14 17v4M3 10h4M3 14h4M17 10h4M17 14h4" />
      <path d="M10.5 12h3" />
    </>
  ),
  payments: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="M3 10h18M7 15h3" />
      <path d="M16 13.5l1.2 1.2 2.3-2.4" />
    </>
  ),
  code: <path d="M8 8l-4 4 4 4M16 8l4 4-4 4M13.5 5l-3 14" />,
  compass: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M15.5 8.5l-2 5-5 2 2-5z" />
    </>
  ),
  cloud: <path d="M7 18h10.5a4 4 0 0 0 .6-7.95A6 6 0 0 0 6.3 9.6 4.25 4.25 0 0 0 7 18z" />,
  hardware: (
    <>
      <rect x="3" y="4" width="18" height="12" rx="2" />
      <path d="M8 20h8M12 16v4" />
    </>
  ),
};

export function ServiceGlyph({ name, size = 28 }: { name: ServiceIcon; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {paths[name]}
    </svg>
  );
}

export function ArrowIcon({ size = 16, direction = "down-right" }: { size?: number; direction?: "right" | "down-right" | "up" }) {
  const d = direction === "right" ? "M5 12h14M13 6l6 6-6 6" : direction === "up" ? "M12 19V5M6 11l6-6 6 6" : "M7 7l10 10M17 9v8H9";
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

const social = {
  linkedin: "M6 9v9M6 6v.01M10 18v-5a3 3 0 0 1 6 0v5M10 9v9",
  facebook: "M14 21v-8h3l.5-3.5H14V7.75c0-1 .3-1.75 1.75-1.75H17.6V3.1A24 24 0 0 0 15 3c-2.6 0-4.4 1.6-4.4 4.5v2H8V13h2.6v8",
  x: "M4 4l16 16M20 4L4 20",
} as const;

export function SocialIcon({ name }: { name: keyof typeof social }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={social[name]} />
    </svg>
  );
}
