import type { StaticImageData } from "next/image";
import type { ServiceIcon } from "@/lib/navigation";
import ai from "./service-ai.jpg";
import architecture from "./service-architecture.jpg";
import cloud from "./service-cloud.jpg";
import code from "./service-code.jpg";
import hardware from "./service-hardware.jpg";
import payments from "./service-payments.jpg";

// Built-in hero photo of each expertise page, keyed by its menu icon (see serviceLines).
// "Photo du haut de page" in Sanity replaces it when the editor sets one.
export const serviceHeroes: Record<ServiceIcon, StaticImageData> = {
  ai,
  payments,
  code,
  compass: architecture,
  cloud,
  hardware,
};
