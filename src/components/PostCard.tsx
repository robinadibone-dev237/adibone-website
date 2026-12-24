import Image from "next/image";
import Link from "next/link";

// One card of the blog and client story lists: photo on top, no frame (styles: .post-* in globals.css).
// No hooks, so it renders on the server (home page, detail pages) and inside FilterList (client).
export type PostCardData = {
  key: string;
  href: string;
  title: string;
  kicker?: string;
  text?: string;
  meta?: string;
  // Already sized and cropped on the server. Decorative: the title says what the card is.
  image?: { src: string; blur?: string };
  // Client stories only: the words that slide in on hover ("En savoir plus").
  more?: string;
};

// Two looks, so a client story never looks like a blog post:
// - "article": photo on top, text below (magazine);
// - "story": the photo fills the card, white text over a dark shade (case study).
// featureFirst: the first card is shown large, photo beside the text (blog "à la une").
export function PostGrid({
  items,
  featureFirst = false,
  variant = "article",
}: {
  items: PostCardData[];
  featureFirst?: boolean;
  variant?: "article" | "story";
}) {
  return (
    <ul className={variant === "story" ? "post-grid is-stories" : "post-grid"}>
      {items.map((item, i) => {
        const featured = featureFirst && i === 0 && items.length > 2;
        return (
          <li
            key={item.key}
            className={featured ? "post-item is-featured" : "post-item"}
            style={{ "--i": Math.min(i, 8) } as React.CSSProperties}
          >
            <Link className="post-card" href={item.href}>
              {item.image && (
                <span className="post-media">
                  <Image
                    src={item.image.src}
                    alt=""
                    fill
                    sizes={featured ? "(min-width: 900px) 640px, 100vw" : "(min-width: 900px) 400px, 100vw"}
                    placeholder={item.image.blur ? "blur" : "empty"}
                    blurDataURL={item.image.blur}
                  />
                </span>
              )}
              <span className="post-body">
                {item.kicker && <span className="post-kicker">{item.kicker}</span>}
                <h3 className="post-title">{item.title}</h3>
                {item.text && <span className="post-text">{item.text}</span>}
                {item.meta && <span className="post-meta">{item.meta}</span>}
                {item.more && (
                  <span className="post-more" aria-hidden="true">
                    {item.more} →
                  </span>
                )}
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
