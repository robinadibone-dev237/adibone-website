"use client";

import { documentInternationalization } from "@sanity/document-internationalization";
import { visionTool } from "@sanity/vision";
import { defineConfig } from "sanity";
import { structureTool } from "sanity/structure";
import { apiVersion, dataset, projectId } from "./src/sanity/env";
import { schemaTypes, translatedTypes } from "./src/sanity/schemaTypes";
import { documentActions, newDocumentOptions, structure } from "./src/sanity/structure";

// Sanity Studio, embedded in the Next.js app at /studio.
export default defineConfig({
  name: "adibone",
  title: "Adibone website",
  basePath: "/studio",
  projectId,
  dataset,
  schema: { types: schemaTypes },
  document: { newDocumentOptions, actions: documentActions },
  plugins: [
    structureTool({ structure, title: "Contenu" }),
    documentInternationalization({
      supportedLanguages: [
        { id: "en", title: "English" },
        { id: "fr", title: "Français" },
        { id: "es", title: "Español" },
      ],
      schemaTypes: translatedTypes,
    }),
    // GROQ playground: useful for the developer, confusing for editors. Shown in development only.
    ...(process.env.NODE_ENV === "development" ? [visionTool({ defaultApiVersion: apiVersion })] : []),
  ],
});
