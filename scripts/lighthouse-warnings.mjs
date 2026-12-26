// The LCP warning Lighthouse CI can't express (an assertion has one level): after `lhci autorun`,
// reads the reports it kept in .lighthouseci/ and warns, without failing, when a page's median
// LCP is over its budget + 10%. The + 25% error is lighthouserc.cjs's own assertion, on the same
// median (Lighthouse CI's "median": the middle value, or the mean of the middle two).
import { readdirSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";

const { LCP_MS } = createRequire(import.meta.url)("../lighthouserc.cjs");
const dir = ".lighthouseci";
const byPath = new Map();
for (const file of readdirSync(dir).filter((name) => /^lhr-.*\.json$/.test(name))) {
  const report = JSON.parse(readFileSync(`${dir}/${file}`, "utf8"));
  const path = new URL(report.finalDisplayedUrl ?? report.finalUrl).pathname;
  const lcp = report.audits["largest-contentful-paint"]?.numericValue;
  if (typeof lcp === "number") byPath.set(path, [...(byPath.get(path) ?? []), lcp]);
}

for (const [path, budget] of Object.entries(LCP_MS)) {
  const runs = (byPath.get(path) ?? []).sort((a, b) => a - b);
  if (runs.length === 0) continue;
  const middle = Math.floor((runs.length - 1) / 2);
  const median = runs.length % 2 === 1 ? runs[middle] : (runs[middle] + runs[middle + 1]) / 2;
  const limit = Math.round(budget * 1.1);
  const line = `${path}: median LCP ${Math.round(median)} ms (warn above ${limit} ms, fail above ${Math.round(budget * 1.25)} ms)`;
  // GitHub shows ::warning:: lines on the run's summary.
  console.log(median > limit ? `::warning title=LCP over budget + 10%::${line}` : line);
}
