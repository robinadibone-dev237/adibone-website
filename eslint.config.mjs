import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { FlatCompat } from "@eslint/eslintrc";

const compat = new FlatCompat({ baseDirectory: dirname(fileURLToPath(import.meta.url)) });

const config = [
  { ignores: [".next/**", "node_modules/**", "next-env.d.ts", "backups/**", "playwright-report/**", "test-results/**"] },
  ...compat.extends("next/core-web-vitals", "next/typescript"),
  // Link preview images are drawn by ImageResponse, which only knows plain <img>. Next's rule already
  // skips these files on Linux (CI) but not on Windows (its path check expects "/"): off for both.
  { files: ["**/opengraph-image.tsx", "**/twitter-image.tsx"], rules: { "@next/next/no-img-element": "off" } },
];

export default config;
