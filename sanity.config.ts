"use client";

import { documentInternationalization } from "@sanity/document-internationalization";
import { visionTool } from "@sanity/vision";
import { defineConfig } from "sanity";
import { structureTool } from "sanity/structure";
import { apiVersion, dataset, projectId } from "./src/sanity/env";
import { schemaTypes, translatedTypes } from "./src/sanity/schemaTypes";

// Sanity Studio, embedded in the Next.js app at /studio.
export default defineConfig({
  name: "adibone",
  title: "Adibone website",
  basePath: "/studio",
  projectId,
  dataset,
  schema: { types: schemaTypes },
  plugins: [
    structureTool(),
    documentInternationalization({
      supportedLanguages: [
        { id: "en", title: "English" },
        { id: "fr", title: "Français" },
        { id: "es", title: "Español" },
      ],
      schemaTypes: translatedTypes,
    }),
    visionTool({ defaultApiVersion: apiVersion }),
  ],
});
