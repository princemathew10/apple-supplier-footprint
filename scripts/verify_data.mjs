import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");

const DATA = require(path.join(rootDir, "data.js"));
const BLOCS = DATA.meta.regionalBlocs;
const keyOf = (name) => name.trim().toLowerCase();

function checkDatasetIntegrity(list, label) {
  const seen = new Set();
  for (const entry of list) {
    assert(entry.name && entry.name.trim() === entry.name, `${label}: untrimmed/empty name "${entry.name}"`);
    const k = keyOf(entry.name);
    assert(!seen.has(k), `${label}: duplicate supplier "${entry.name}"`);
    seen.add(k);

    const countries = Object.keys(entry.locations);
    assert(countries.length > 0, `${label}: "${entry.name}" has no countries`);
    for (const country of countries) {
      assert(country.trim() === country && country.length > 0, `${label}: bad country key "${country}"`);
      assert(country !== "China", `${label}: un-normalized "China" key in "${entry.name}"`);
      assert(BLOCS[country], `${label}: missing regional bloc mapping for "${country}"`);
      const regions = entry.locations[country];
      assert(Array.isArray(regions) && regions.length > 0, `${label}: empty regions for ${entry.name} / ${country}`);
      const regSeen = new Set();
      for (const r of regions) {
        assert(typeof r === "string" && r.trim() === r && r.length > 0, `${label}: bad region "${r}" in ${entry.name}/${country}`);
        assert(r !== "Biejing", `${label}: un-normalized "Biejing" in ${entry.name}`);
        assert(!regSeen.has(r.toLowerCase()), `${label}: duplicate region "${r}" in ${entry.name}/${country}`);
        regSeen.add(r.toLowerCase());
      }
    }
  }
  return seen;
}

const keys22 = checkDatasetIntegrity(DATA.fy2022, "FY2022");
const keys23 = checkDatasetIntegrity(DATA.fy2023, "FY2023");

const map22 = new Map(DATA.fy2022.map((s) => [keyOf(s.name), s]));
const map23 = new Map(DATA.fy2023.map((s) => [keyOf(s.name), s]));
const allKeys = [...new Set([...keys22, ...keys23])];
const displayName = (k) => (map23.get(k) || map22.get(k)).name;

function globalTotals(list) {
  let footprints = 0;
  let sites = 0;
  let multiCountry = 0;
  const countries = new Set();
  for (const s of list) {
    const cs = Object.keys(s.locations);
    if (cs.length >= 2) multiCountry++;
    footprints += cs.length;
    for (const c of cs) {
      countries.add(c);
      sites += s.locations[c].length;
    }
  }
  return { suppliers: list.length, footprints, sites, multiCountry, countries: countries.size };
}

const tot22 = globalTotals(DATA.fy2022);
const tot23 = globalTotals(DATA.fy2023);

console.log("=== GLOBAL FOOTPRINT TOTALS ===");
console.log(`Unique suppliers:          ${tot22.suppliers} -> ${tot23.suppliers} (${tot23.suppliers - tot22.suppliers})`);
console.log(`Unique global union:       ${allKeys.length}`);
console.log(`Supplier-country pairs:    ${tot22.footprints} -> ${tot23.footprints} (+${tot23.footprints - tot22.footprints})`);
console.log(`Supplier-region sites:     ${tot22.sites} -> ${tot23.sites} (+${tot23.sites - tot22.sites})`);
console.log(`Avg countries/supplier:    ${(tot22.footprints / tot22.suppliers).toFixed(2)} -> ${(tot23.footprints / tot23.suppliers).toFixed(2)}`);
console.log(`Multi-country suppliers:   ${tot22.multiCountry} -> ${tot23.multiCountry}`);

assert.equal(tot22.suppliers, 188, "FY22 global suppliers must be 188");
assert.equal(tot23.suppliers, 187, "FY23 global suppliers must be 187");
assert.equal(tot22.footprints, 432, "FY22 footprints must be 432");
assert.equal(tot23.footprints, 470, "FY23 footprints must be 470");
assert.equal(tot22.sites, 710, "FY22 sites must be 710");
assert.equal(tot23.sites, 761, "FY23 sites must be 761");

// Analyze every country
const allCountries = new Set();
for (const s of DATA.fy2022) Object.keys(s.locations).forEach((c) => allCountries.add(c));
for (const s of DATA.fy2023) Object.keys(s.locations).forEach((c) => allCountries.add(c));

const countryStats = new Map();
for (const c of allCountries) {
  let c22 = 0, c23 = 0, s22 = 0, s23 = 0, entered = 0, exited = 0;
  for (const k of allKeys) {
    const r22 = map22.get(k)?.locations[c] || [];
    const r23 = map23.get(k)?.locations[c] || [];
    if (r22.length) { c22++; s22 += r22.length; }
    if (r23.length) { c23++; s23 += r23.length; }
    if (!r22.length && r23.length) entered++;
    if (r22.length && !r23.length) exited++;
  }
  assert.equal(c22 + entered - exited, c23, `${c} reconciliation failed`);
  countryStats.set(c, { country: c, c22, c23, net: c23 - c22, abs: Math.abs(c23 - c22), s22, s23, entered, exited });
}

console.log("\n=== TOP MOVERS BY |NET CHANGE| ===");
const movers = [...countryStats.values()].sort((a, b) => b.abs - a.abs || b.c23 - a.c23);
for (const m of movers.slice(0, 8)) {
  const pct = m.c22 ? (((m.c23 - m.c22) / m.c22) * 100).toFixed(1) + "%" : "NEW";
  console.log(`  ${m.country.padEnd(18)} ${String(m.c22).padStart(3)} -> ${String(m.c23).padStart(3)} | net ${m.net >= 0 ? "+" : ""}${m.net} (${pct}) | +${m.entered}/-${m.exited} | sites ${m.s22}->${m.s23}`);
}

assert.equal(countryStats.get("Vietnam").net, 10, "Vietnam net must be +10");
assert.equal(countryStats.get("South Korea").net, 8, "South Korea net must be +8");
assert.equal(countryStats.get("Taiwan").net, 7, "Taiwan net must be +7");
assert.equal(countryStats.get("Thailand").net, 6, "Thailand net must be +6");
assert.equal(countryStats.get("China mainland").net, 6, "China mainland net must be +6");
assert.equal(countryStats.get("United States").net, -6, "United States net must be -6");
assert.equal(countryStats.get("India").c22, 14, "India FY22 must be 14");
assert.equal(countryStats.get("India").c23, 14, "India FY23 must be 14");

// Regional bloc totals
function blocTotals(list) {
  const out = {};
  for (const b of new Set(Object.values(BLOCS))) out[b] = { unique: new Set(), footprints: 0, sites: 0 };
  for (const s of list) {
    for (const [c, regs] of Object.entries(s.locations)) {
      const b = BLOCS[c];
      out[b].unique.add(keyOf(s.name));
      out[b].footprints++;
      out[b].sites += regs.length;
    }
  }
  return out;
}

const b22 = blocTotals(DATA.fy2022);
const b23 = blocTotals(DATA.fy2023);
console.log("\n=== REGIONAL BLOCS (FOOTPRINTS / UNIQUE / SITES) ===");
for (const b of Object.keys(b22)) {
  console.log(`  ${b.padEnd(24)} fp: ${b22[b].footprints}->${b23[b].footprints} | uniq: ${b22[b].unique.size}->${b23[b].unique.size} | sites: ${b22[b].sites}->${b23[b].sites}`);
}

// Export full global 203-supplier CSV
const exportsDir = path.join(rootDir, "exports");
fs.mkdirSync(exportsDir, { recursive: true });
const csvEscape = (v) => {
  const s = String(v ?? "");
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

const headers = [
  "Supplier Name",
  "FY2022 Global Status",
  "FY2023 Global Status",
  "FY22 Countries Count",
  "FY23 Countries Count",
  "Net Country Change",
  "FY22 Regional Sites",
  "FY23 Regional Sites",
  "Countries Added (FY23)",
  "Countries Dropped (FY23)",
  "FY23 Countries List",
  "China FY23 Provinces",
  "Vietnam FY23 Provinces",
  "India FY23 States",
  "FY23 Regional Blocs"
];

const rows = [headers.map(csvEscape).join(",")];
const sortedKeys = [...allKeys].sort((a, b) => displayName(a).localeCompare(displayName(b)));

for (const k of sortedKeys) {
  const s22 = map22.get(k);
  const s23 = map23.get(k);
  const c22 = s22 ? Object.keys(s22.locations).sort() : [];
  const c23 = s23 ? Object.keys(s23.locations).sort() : [];
  const sites22 = c22.reduce((sum, c) => sum + s22.locations[c].length, 0);
  const sites23 = c23.reduce((sum, c) => sum + s23.locations[c].length, 0);
  const added = c23.filter((c) => !c22.includes(c));
  const dropped = c22.filter((c) => !c23.includes(c));
  const blocs23 = [...new Set(c23.map((c) => BLOCS[c]))].sort();

  rows.push([
    displayName(k),
    s22 ? "Present" : "Not Listed",
    s23 ? "Present" : "Not Listed",
    c22.length,
    c23.length,
    c23.length - c22.length,
    sites22,
    sites23,
    added.join("; "),
    dropped.join("; "),
    c23.join("; "),
    (s23?.locations["China mainland"] || []).join("; "),
    (s23?.locations["Vietnam"] || []).join("; "),
    (s23?.locations["India"] || []).join("; "),
    blocs23.join("; ")
  ].map(csvEscape).join(","));
}

const outPath = path.join(exportsDir, "apple_suppliers_fy22_fy23_comparison.csv");
fs.writeFileSync(outPath, rows.join("\n") + "\n", "utf8");
console.log(`\nALL GLOBAL ASSERTIONS PASSED. Exported ${rows.length - 1} suppliers to ${outPath}`);
