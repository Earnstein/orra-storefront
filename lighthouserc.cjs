// Lighthouse budgets (M7 module 5): the production build on :3100, as the e2e tests serve it.
// Mobile emulation with Lighthouse's simulated throttling (computed, so steadier than real
// throttling on shared runners), 5 runs a page, the median run asserted. Bytes and layout shift
// are deterministic and fail the build; LCP gets room, as CI timings are noisy.
// `npm run test:lighthouse` needs `npm run build` and a seeded database, like the e2e tests.
// eslint-disable-next-line @typescript-eslint/no-require-imports -- Lighthouse CI loads this file as CommonJS.
const { execFileSync } = require("node:child_process");

const BASE = "http://localhost:3100";
const PAGES = ["/", "/collections/women", "/products/leather-tote-tan"];

/** Starts the server only when nothing answers on :3100 yet (a local server is reused). */
function serverRunning() {
  try {
    execFileSync(process.execPath, ["-e", `fetch(${JSON.stringify(BASE)}).then(() => process.exit(0), () => process.exit(1))`], {
      stdio: "ignore",
      timeout: 10_000,
    });
    return true;
  } catch {
    return false;
  }
}

// Provisional: measured locally (5 runs a page, 2026-12-26), until CI's runner is measured.
// Script bytes (transferred) = v0.7.0's + 6 KiB (the M7 spec's limit for monitoring and analytics;
// v0.7.0 sent 288,333 and 328,043 bytes, M7's build 3,375 more). LCP = M7's median, which warns at
// + 10% and fails at + 25%. Layout shift measured 0 on every run of both builds.
const KIB = 1024;
const SCRIPT_BYTES = {
  "/": 288_333 + 6 * KIB,
  "/collections/women": 328_043 + 6 * KIB,
  "/products/leather-tote-tan": 328_043 + 6 * KIB,
};
const LCP_MS = { "/": 3_758, "/collections/women": 4_809, "/products/leather-tote-tan": 3_914 };

const median = { aggregationMethod: "median-run" };

module.exports = {
  // Read by scripts/lighthouse-warnings.mjs; Lighthouse CI reads only `ci`.
  LCP_MS,
  ci: {
    collect: {
      url: PAGES.map((path) => BASE + path),
      numberOfRuns: 5,
      ...(serverRunning()
        ? {}
        : {
            startServerCommand: "npm run start -- -p 3100",
            startServerReadyPattern: "Ready in",
            startServerReadyTimeout: 120_000,
          }),
      settings: {
        // Lighthouse's default: a mid-range phone on a slow 4G connection, simulated.
        formFactor: "mobile",
        throttlingMethod: "simulate",
        onlyCategories: ["performance"],
        // A shared runner has no GPU or sandbox to spare.
        chromeFlags: "--headless=new --no-sandbox --disable-gpu",
      },
    },
    assert: {
      assertMatrix: PAGES.map((path) => ({
        matchingUrlPattern: `^${BASE}${path === "/" ? "/$" : path.replace(/\//g, "\\/") + "$"}`,
        assertions: {
          "resource-summary:script:size": ["error", { ...median, maxNumericValue: SCRIPT_BYTES[path] }],
          "cumulative-layout-shift": ["error", { ...median, maxNumericValue: 0.1 }],
          // The true median of the 5 LCPs ("median-run" would take the LCP of the run nearest the
          // median FCP and TTI), the value scripts/lighthouse-warnings.mjs warns on at + 10%: an
          // assertion has one level.
          "largest-contentful-paint": ["error", { aggregationMethod: "median", maxNumericValue: Math.round(LCP_MS[path] * 1.25) }],
        },
      })),
    },
    // Reports stay on disk (a CI artifact on failure), never on a public server.
    upload: { target: "filesystem", outputDir: ".lighthouseci/reports" },
  },
};
