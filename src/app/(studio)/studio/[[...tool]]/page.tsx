import { NextStudio } from "next-sanity/studio";
import config from "../../../../../sanity.config";

// Sanity Studio for editors, at /studio (spec §7 CMS).
export const dynamic = "force-static";
export { metadata, viewport } from "next-sanity/studio";

export default function StudioPage() {
  return <NextStudio config={config} />;
}
