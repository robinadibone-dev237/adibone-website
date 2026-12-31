import Image from "next/image";
import Link from "next/link";
import { ScrollDots } from "./interactive/ScrollDots";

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
  // Studio Aperçu only (editAttr): a click on the photo opens the photo field of the document.
  edit?: string;
};

// Two looks, so a client story never looks like a blog post:
// - "article": rounded photo, category tag, title underlined in orange on hover;
// - "story": square photo shown in full, client in blue text, orange line under the photo on hover;
//   on phones the stories become a swipe carousel with dots.
// carousel: swipe carousel on phones (default for stories; the home page uses it for articles too).
// featureFirst: the first card is shown large, photo beside the text (blog "à la une").
// tiles: listing pages only (blog, client stories): the text sits on the photo, under a dark shade.
export function PostGrid({
  items,
  featureFirst = false,
  variant = "article",
  carousel = variant === "story",
  tiles = false,
}: {
  items: PostCardData[];
  featureFirst?: boolean;
  variant?: "article" | "story";
  carousel?: boolean;
  tiles?: boolean;
}) {
  const className = ["post-grid", variant === "story" && "is-stories", carousel && !tiles && "is-carousel", tiles && "is-tiles"]
    .filter(Boolean)
    .join(" ");
  return (
    <>
      <ul className={className}>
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
                  <span className="post-media" data-sanity={item.edit}>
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
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
      {carousel && !tiles && items.length > 1 && <ScrollDots count={items.length} />}
    </>
  );
}
