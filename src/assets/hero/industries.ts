import type { StaticImageData } from "next/image";
import banking from "./industry-banking.jpg";
import publicSector from "./industry-public.jpg";
import smes from "./industry-smes.jpg";

// Built-in hero photo of each industry page, in the order of `industries` (see navigation.ts).
// "Photo du haut de page" in Sanity replaces it when the editor sets one.
export const industryHeroes: StaticImageData[] = [banking, smes, publicSector];
