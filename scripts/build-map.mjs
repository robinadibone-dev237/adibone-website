// Builds the France / Africa map for the site from Natural Earth 50m countries (public domain).
// Usage: node scripts/build-map.mjs <ne_50m_admin_0_countries.geojson> .  (file from github.com/nvkelso/natural-earth-vector)
// Writes public/maps/world-land.svg (SVG luminance mask)
// and src/lib/map-shapes.ts (France, Cameroon and mapPoint() for the pins, same coordinates).
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
const [, , src, repo] = process.argv;
const geo = JSON.parse(readFileSync(src, "utf8"));
// Land drawn over a wide area, so the map never shows a cut edge; the view frames France to Cameroon.
const B = { w: -60, e: 100, s: -45, n: 78 };
const V = { w: -16, e: 38, s: -2, n: 54 };
const K = 0.92,
  S = 10;
const P = ([lon, lat]) => [(lon - B.w) * K * S, (B.n - lat) * S];
const W = Math.round((B.e - B.w) * K * S),
  H = Math.round((B.n - B.s) * S);
const near = (ring) => ring.some(([x, y]) => x >= B.w - 8 && x <= B.e + 8 && y >= B.s - 8 && y <= B.n + 8);

function dp(pts, tol) {
  if (pts.length < 4) return pts;
  const keep = new Uint8Array(pts.length);
  keep[0] = keep[pts.length - 1] = 1;
  const stack = [[0, pts.length - 1]];
  while (stack.length) {
    const [a, b] = stack.pop();
    let max = 0,
      idx = -1;
    const [ax, ay] = pts[a],
      [bx, by] = pts[b],
      dx = bx - ax,
      dy = by - ay,
      len = Math.hypot(dx, dy) || 1;
    for (let i = a + 1; i < b; i++) {
      const d = Math.abs(dy * pts[i][0] - dx * pts[i][1] + bx * ay - by * ax) / len;
      if (d > max) {
        max = d;
        idx = i;
      }
    }
    if (max > tol && idx > 0) {
      keep[idx] = 1;
      stack.push([a, idx], [idx, b]);
    }
  }
  return pts.filter((_, i) => keep[i]);
}
function path(ring, tol) {
  // A ring starts and ends on the same point: simplify its two halves separately.
  const all = ring.map(P),
    mid = Math.floor(all.length / 2);
  const pts = [...dp(all.slice(0, mid + 1), tol), ...dp(all.slice(mid), tol).slice(1)].map(([x, y]) => [Math.round(x), Math.round(y)]);
  const out = [];
  for (const p of pts) if (!out.length || out.at(-1)[0] !== p[0] || out.at(-1)[1] !== p[1]) out.push(p);
  if (out.length < 3) return "";
  return "M" + out.map((p) => p.join(" ")).join("L") + "Z";
}
const polysOf = (g) => (g.type === "Polygon" ? [g.coordinates] : g.type === "MultiPolygon" ? g.coordinates : []);

let all = "";
const shapes = {};
for (const f of geo.features) {
  const id = f.properties.ADM0_A3;
  const polys = polysOf(f.geometry).filter((p) => near(p[0]));
  if (!polys.length) continue;
  all += polys.map((p) => p.map((r) => path(r, 1.6)).join("")).join("");
  if (id === "FRA" || id === "CMR") {
    // Metropolitan France and Corsica only.
    const own = polys.filter((p) => id !== "FRA" || p[0].every(([lon, lat]) => lon > -6 && lat > 41));
    shapes[id] = own.map((p) => p.map((r) => path(r, 0.7)).join("")).join("");
  }
}
// Luminance mask: land white, borders black (they show as thin gaps between countries).
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><path fill="#fff" stroke="#000" stroke-width="1.3" stroke-linejoin="round" d="${all}"/></svg>\n`;
mkdirSync(join(repo, "public/maps"), { recursive: true });
writeFileSync(join(repo, "public/maps/world-land.svg"), svg);
const pt = (lon, lat) => P([lon, lat]).map((n) => Math.round(n));
const [vx, vy] = pt(V.w, V.n),
  [vx2, vy2] = pt(V.e, V.s);
writeFileSync(
  join(repo, "src/lib/map-shapes.ts"),
  `// Generated from Natural Earth 50m countries (public domain) by scripts/build-map.mjs.
// Same coordinates as public/maps/world-land.svg: lon ${B.w}..${B.e}, lat ${B.s}..${B.n}.
export const mapShapes = {
  width: ${W},
  height: ${H},
  // Area always shown, France to Cameroon (lon ${V.w}..${V.e}, lat ${V.s}..${V.n}).
  view: [${vx}, ${vy}, ${vx2 - vx}, ${vy2 - vy}] as const,
  france: "${shapes.FRA}",
  cameroon: "${shapes.CMR}",
};

// Map position of a place (the offices' "Position sur la carte" in Sanity).
export function mapPoint(lat: number, lng: number): [number, number] {
  return [(lng + ${-B.w}) * ${+(K * S).toFixed(2)}, (${B.n} - lat) * ${S}];
}
`,
);
console.log(W, H, "land", (all.length / 1024).toFixed(0) + " KB", "FRA", shapes.FRA.length, "CMR", shapes.CMR.length);
