// Post-launch check of the public sites (read-only: it only sends GET requests).
//   npm run check:live                         -> https://adibone-ts.com and https://africa.adibone-ts.com
//   npm run check:live -- https://adibone-test.vercel.app https://adibone-africa-test.vercel.app
// The first address is the France site, the second the Africa site.
// Every line is ✓ (good), ! (to look at, not blocking) or ✗ (must be fixed). Exit code 1 if any ✗.

const [franceArg, africaArg] = process.argv.slice(2);
const sites = [
  { name: "France", origin: (franceArg ?? "https://adibone-ts.com").replace(/\/+$/, ""), france: true },
  { name: "Africa", origin: (africaArg ?? "https://africa.adibone-ts.com").replace(/\/+$/, ""), france: false },
];
const SANITY_PROJECT = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || "hb6xkla7";
const SANITY_DATASET = process.env.NEXT_PUBLIC_SANITY_DATASET || "production";

let failures = 0;
const ok = (msg) => console.log(`  ✓ ${msg}`);
const warn = (msg) => console.log(`  ! ${msg}`);
const fail = (msg) => {
  failures++;
  console.log(`  ✗ ${msg}`);
};
// ✓ good when pass is true, else bad (✗, or ! with onBad = warn).
const check = (pass, good, bad, onBad = fail) => (pass ? ok(good) : onBad(bad));

async function get(url, init = {}) {
  const res = await fetch(url, {
    redirect: "manual",
    signal: AbortSignal.timeout(30000),
    headers: { "user-agent": "adibone-check-live" },
    ...init,
  });
  return { res, text: init.method === "HEAD" ? "" : await res.text() };
}

async function checkSite({ name, origin, france }) {
  console.log(`\n${name} — ${origin}`);

  // 1. Key pages answer 200.
  const pages = ["/fr", "/en", "/es", "/fr/contact", "/fr/expertises", "/fr/mentions-legales"];
  for (const p of pages) {
    try {
      const { res } = await get(origin + p);
      check(res.status === 200, `${p} → 200`, `${p} → ${res.status}`);
    } catch (e) {
      fail(`${p} → no answer (${e.message})`);
    }
  }

  // 2. Indexing allowed: no X-Robots-Tag noindex, no meta robots noindex, robots.txt not blocking everything.
  const home = await get(origin + "/fr");
  const xRobots = home.res.headers.get("x-robots-tag") ?? "";
  check(!/noindex/i.test(xRobots), "no X-Robots-Tag noindex", `X-Robots-Tag: ${xRobots} (NEXT_PUBLIC_NOINDEX is still set)`);
  check(!/<meta[^>]+name="robots"[^>]+noindex/i.test(home.text), "no meta robots noindex", "meta robots noindex on /fr");
  const robots = await get(origin + "/robots.txt");
  if (/^Disallow:\s*\/\s*$/im.test(robots.text) && !/^Allow:\s*\/\s*$/im.test(robots.text)) fail("robots.txt blocks the whole site");
  else ok("robots.txt allows indexing");
  check(
    robots.text.includes(`Sitemap: ${origin}/sitemap.xml`),
    "robots.txt points to this site's sitemap",
    `robots.txt has no "Sitemap: ${origin}/sitemap.xml"`,
  );

  // 3. Canonical and sitemap use this domain.
  const contact = await get(origin + "/fr/contact");
  const canonical = contact.text.match(/<link[^>]+rel="canonical"[^>]+href="([^"]+)"/i)?.[1];
  if (!canonical) fail("no canonical link on /fr/contact");
  else check(canonical.startsWith(origin), `canonical on this domain (${canonical})`, `canonical points elsewhere: ${canonical}`);
  const sitemap = await get(origin + "/sitemap.xml");
  const locs = [...sitemap.text.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  const foreign = locs.filter((l) => !l.startsWith(origin));
  if (!locs.length) fail("sitemap.xml is empty or missing");
  else
    check(
      !foreign.length,
      `sitemap: ${locs.length} URLs, all on this domain`,
      `${foreign.length} sitemap URLs on another domain, e.g. ${foreign[0]}`,
    );
  // A sample of sitemap URLs must answer 200.
  const sample = locs.filter((_, i) => i % Math.max(1, Math.floor(locs.length / 8)) === 0).slice(0, 8);
  const broken = [];
  for (const l of sample) {
    const { res } = await get(l);
    if (res.status !== 200) broken.push(`${l} (${res.status})`);
  }
  check(!broken.length, `${sample.length} sitemap URLs checked: all 200`, `sitemap URLs not answering 200: ${broken.join(", ")}`);

  // 4. HTTPS: http:// redirects to https://, HSTS is sent.
  if (origin.startsWith("https://")) {
    try {
      const { res } = await get(origin.replace("https://", "http://") + "/fr");
      const to = res.headers.get("location") ?? "";
      check(
        res.status >= 300 && res.status < 400 && to.startsWith("https://"),
        `http → https (${res.status})`,
        `http:// answers ${res.status} without redirecting to https`,
      );
    } catch (e) {
      warn(`http:// not reachable (${e.message})`);
    }
  }
  const headers = home.res.headers;
  check(headers.has("strict-transport-security"), "HSTS header", "no Strict-Transport-Security header");
  check(headers.has("x-content-type-options"), "X-Content-Type-Options header", "no X-Content-Type-Options header", warn);
  check(headers.has("content-security-policy"), "Content-Security-Policy header", "no Content-Security-Policy header", warn);

  // 5. France only: www → apex, and the old WordPress addresses.
  if (france) {
    const host = new URL(origin).host;
    if (!host.startsWith("www.") && !host.endsWith(".vercel.app")) {
      try {
        const { res } = await get(`https://www.${host}/`);
        const to = res.headers.get("location") ?? "";
        check(
          res.status >= 300 && res.status < 400 && to.startsWith(origin),
          `www.${host} redirects to ${origin}`,
          `www.${host} answers ${res.status} without redirecting to ${origin}`,
        );
      } catch (e) {
        fail(`www.${host} not reachable (${e.message})`);
      }
    }
    const legacy = [
      ["/services", 301, "/fr/expertises"],
      ["/contact", 301, "/fr/contact"],
      ["/portfolio", 410, null],
      ["/wp-admin", 410, null],
    ];
    for (const [p, code, to] of legacy) {
      const { res } = await get(origin + p);
      const loc = res.headers.get("location") ?? "";
      if (res.status !== code && !(code === 301 && res.status === 308)) fail(`old WordPress ${p} → ${res.status} (expected ${code})`);
      else if (to && !loc.endsWith(to)) fail(`old WordPress ${p} → ${loc} (expected ${to})`);
      else ok(`old WordPress ${p} → ${res.status}${to ? ` ${to}` : ""}`);
    }
  }
}

// 6. Sanity: no sample content and no test article left (read through the public API).
async function checkSanity() {
  console.log(`\nSanity — project ${SANITY_PROJECT}, dataset ${SANITY_DATASET}`);
  const query = encodeURIComponent(
    `{"samples": count(*[_id match "sample-*"]), "tests": *[_type == "article" && !(_id in path("drafts.**")) && title match "test"]{title}}`,
  );
  try {
    const res = await fetch(`https://${SANITY_PROJECT}.api.sanity.io/v2025-01-01/data/query/${SANITY_DATASET}?query=${query}`, {
      signal: AbortSignal.timeout(30000),
    });
    if (!res.ok) return warn(`Sanity API answered ${res.status}: check the samples by hand in the Studio`);
    const { result } = await res.json();
    check(
      !result.samples,
      "no sample documents",
      `${result.samples} sample documents still published (npx.cmd sanity exec scripts/samples.ts --with-user-token -- --remove)`,
    );
    check(
      !result.tests.length,
      'no published article titled "test"',
      `test articles still published: ${result.tests.map((t) => t.title).join(", ")}`,
    );
  } catch (e) {
    warn(`Sanity not reachable (${e.message})`);
  }
}

for (const site of sites) await checkSite(site);
await checkSanity();
console.log(failures ? `\n${failures} problem(s) to fix.` : "\nAll checks passed.");
process.exit(failures ? 1 : 0);
