import Image from "next/image";
import { PortableText, type PortableTextBlock, type PortableTextComponents } from "@portabletext/react";
import { urlFor } from "@/sanity/image";

type ImageValue = { asset?: { _ref: string }; alt?: string };

const components: PortableTextComponents = {
  types: {
    image: ({ value }: { value: ImageValue }) =>
      value?.asset ? (
        <Image
          src={urlFor(value).width(1200).url()}
          alt={value.alt ?? ""}
          width={1200}
          height={675}
          sizes="(max-width: 800px) 100vw, 760px"
          loading="lazy"
        />
      ) : null,
  },
  // Section titles get an id from their block key, so a page can link to them ("On this page").
  block: {
    h2: ({ children, value }) => <h2 id={`s-${value._key}`}>{children}</h2>,
  },
  marks: {
    link: ({ children, value }) => {
      const href: string = value?.href ?? "#";
      const external = href.startsWith("http");
      return (
        <a href={href} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
          {children}
        </a>
      );
    },
  },
};

// The h2 section titles of a rich text, with the ids RichText gives them.
export function richTextHeadings(value?: PortableTextBlock[] | null): { id: string; title: string }[] {
  return (value ?? [])
    .filter((b) => b._type === "block" && b.style === "h2" && b._key)
    .map((b) => ({
      id: `s-${b._key}`,
      title: (b.children as { text?: string }[] | undefined)?.map((c) => c.text ?? "").join("") ?? "",
    }))
    .filter((h) => h.title.trim());
}

export function RichText({ value }: { value?: PortableTextBlock[] | null }) {
  if (!value?.length) return null;
  return (
    <div className="prose">
      <PortableText value={value} components={components} />
    </div>
  );
}
