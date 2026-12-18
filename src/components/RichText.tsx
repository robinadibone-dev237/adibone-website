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

export function RichText({ value }: { value?: PortableTextBlock[] | null }) {
  if (!value?.length) return null;
  return (
    <div className="prose">
      <PortableText value={value} components={components} />
    </div>
  );
}
