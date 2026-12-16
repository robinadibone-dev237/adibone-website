import { defineArrayMember, defineField, defineType } from "sanity";

export const seo = defineType({
  name: "seo",
  title: "SEO",
  type: "object",
  fields: [
    defineField({ name: "title", type: "string", validation: (r) => r.max(60).warning("60 characters max for Google") }),
    defineField({ name: "description", type: "text", rows: 3, validation: (r) => r.max(160).warning("160 characters max") }),
    defineField({ name: "image", title: "Share image", type: "image" }),
  ],
});

export const richText = defineType({
  name: "richText",
  title: "Rich text",
  type: "array",
  of: [
    defineArrayMember({
      type: "block",
      styles: [
        { title: "Normal", value: "normal" },
        { title: "Heading 2", value: "h2" },
        { title: "Heading 3", value: "h3" },
        { title: "Quote", value: "blockquote" },
      ],
    }),
    defineArrayMember({
      type: "image",
      fields: [defineField({ name: "alt", title: "Alternative text", type: "string", validation: (r) => r.required() })],
    }),
  ],
});

export const keyFigure = defineType({
  name: "keyFigure",
  title: "Key figure",
  type: "object",
  fields: [
    defineField({ name: "value", type: "string", validation: (r) => r.required() }),
    defineField({ name: "label", type: "string", validation: (r) => r.required() }),
    defineField({ name: "source", type: "string", description: "Internal note: how the figure can be verified (not shown)." }),
  ],
});
