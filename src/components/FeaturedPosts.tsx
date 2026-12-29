import Image from "next/image";
import Link from "next/link";
import type { PostCardData } from "./PostCard";

// Home page latest articles (Robin's design D): the newest article large on the left with a
// "featured" tag, the next ones as a numbered list with a small photo on the right.
// On phones the large article comes first and the list follows. Styles: .feat-* in globals.css.
export function FeaturedPosts({ items, featuredLabel }: { items: PostCardData[]; featuredLabel: string }) {
  const [first, ...rest] = items;
  if (!first) return null;
  return (
    <div className={rest.length ? "feat" : "feat is-single"}>
      <Link className="feat-main" href={first.href}>
        <span className="feat-media">
          {first.image && (
            <Image
              src={first.image.src}
              alt=""
              fill
              sizes="(min-width: 900px) 680px, 100vw"
              placeholder={first.image.blur ? "blur" : "empty"}
              blurDataURL={first.image.blur}
            />
          )}
          <span className="feat-tag">{featuredLabel}</span>
        </span>
        <span className="feat-label">{[first.kicker, first.meta].filter(Boolean).join(" · ")}</span>
        <h3 className="feat-title">{first.title}</h3>
      </Link>
      {rest.length > 0 && (
        <ol className="feat-list">
          {rest.map((item, i) => (
            <li key={item.key}>
              <Link className="feat-row" href={item.href}>
                <span className="feat-num" aria-hidden="true">
                  {String(i + 2).padStart(2, "0")}
                </span>
                <span className="feat-row-body">
                  {item.kicker && <span className="feat-label">{item.kicker}</span>}
                  <h3 className="feat-row-title">{item.title}</h3>
                </span>
                {item.image && (
                  <span className="feat-thumb">
                    <Image
                      src={item.image.src}
                      alt=""
                      fill
                      sizes="140px"
                      placeholder={item.image.blur ? "blur" : "empty"}
                      blurDataURL={item.image.blur}
                    />
                  </span>
                )}
              </Link>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
