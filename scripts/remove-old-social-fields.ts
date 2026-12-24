/**
 * One-off clean-up (2026-12-24): the first seed wrote "facebook" and "twitter" into the France
 * settings. The form has no such fields (the site shows LinkedIn only), so the Studio showed
 * "Champs inconnus trouvés : 2 champs" on Réglages France. This removes them from the
 * published document and from any draft.
 *
 * Usage (runs with the Sanity login of the person running it, no token in .env needed):
 *   npx sanity exec scripts/remove-old-social-fields.ts --with-user-token
 */
import { getCliClient } from "sanity/cli";

const client = getCliClient({ apiVersion: "2025-01-01" });
const fields = ["facebook", "twitter"];

// No top-level await: "sanity exec" bundles scripts as CommonJS.
async function main() {
  const ids: string[] = await client.fetch(
    `*[_type == "entitySettings" && (defined(facebook) || defined(twitter))]._id`,
    {},
    { perspective: "raw" },
  );
  if (ids.length === 0) {
    console.log("Nothing to clean: no settings document has facebook or twitter.");
    return;
  }
  const tx = client.transaction();
  for (const id of ids) tx.patch(id, (p) => p.unset(fields));
  await tx.commit();
  console.log(`Removed ${fields.join(" and ")} from: ${ids.join(", ")}`);
}

main().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
