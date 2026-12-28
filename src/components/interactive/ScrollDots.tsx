"use client";

import { useEffect, useRef, useState } from "react";

// Dots under the client stories carousel (phones only, see .post-dots in globals.css).
// Follows the list rendered just before it; decorative, since every card is a link.
export function ScrollDots({ count }: { count: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const list = ref.current?.previousElementSibling as HTMLElement | null;
    if (!list) return;
    const update = () => {
      const items = list.children;
      if (items.length < 2) return;
      const step = (items[1] as HTMLElement).offsetLeft - (items[0] as HTMLElement).offsetLeft;
      const atEnd = list.scrollLeft + list.clientWidth >= list.scrollWidth - 4;
      setActive(atEnd ? items.length - 1 : Math.round(list.scrollLeft / step));
    };
    list.addEventListener("scroll", update, { passive: true });
    return () => list.removeEventListener("scroll", update);
  }, []);

  return (
    <div ref={ref} className="post-dots" aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <span key={i} className={i === active ? "is-active" : undefined} />
      ))}
    </div>
  );
}
