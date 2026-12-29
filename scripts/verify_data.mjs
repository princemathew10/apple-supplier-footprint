import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");

const DATA = require(path.join(rootDir, "data.js"));
const FOCUS = DATA.meta.focusMarkets; // ["China mainland", "Vietnam", "India"]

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

const globalEntered = allKeys.filter((k) => !map22.has(k) && map23.has(k)).map(displayName).sort();
const globalExited = allKeys.filter((k) => map22.has(k) && !map23.has(k)).map(displayName).sort();

console.log("=== GLOBAL SUMMARY ===");
console.log(`FY2022 unique suppliers: ${DATA.fy2022.length}`);
console.log(`FY2023 unique suppliers: ${DATA.fy2023.length}`);
console.log(`Net global change: ${DATA.fy2023.length - DATA.fy2022.length >= 0 ? "+" : ""}${DATA.fy2023.length - DATA.fy2022.length}`);
console.log(`Global new entrants (${globalEntered.length}):`, globalEntered.join(" | "));
console.log(`Global exits (${globalExited.length}):`, globalExited.join(" | "));

// Analyze focus markets
function analyzeCountry(country) {
  const in22 = [];
  const in23 = [];
  const entered = [];
  const exited = [];
  const retained = [];
  const provinces22 = new Map();
  const provinces23 = new Map();
  let sites22 = 0;
  let sites23 = 0;

  for (const k of allKeys) {
    const s22 = map22.get(k);
    const s23 = map23.get(k);
    const r22 = s22?.locations[country] || [];
    const r23 = s23?.locations[country] || [];
    const name = displayName(k);

    if (r22.length) {
      in22.push(name);
      sites22 += r22.length;
      for (const r of r22) provinces22.set(r, (provinces22.get(r) || 0) + 1);
    }
    if (r23.length) {
      in23.push(name);
      sites23 += r23.length;
      for (const r of r23) provinces23.set(r, (provinces23.get(r) || 0) + 1);
    }
    if (!r22.length && r23.length) {
      entered.push({
        name,
        type: s22 ? "Existing Apple Supplier" : "New to Apple List",
        regions23: r23
      });
    } else if (r22.length && !r23.length) {
      exited.push({
        name,
        type: s23 ? "Dropped Country Only" : "Exited Apple List",
        regions22: r22
      });
    } else if (r22.length && r23.length) {
      const added = r23.filter((r) => !r22.includes(r));
      const removed = r22.filter((r) => !r23.includes(r));
      retained.push({ name, r22, r23, added, removed });
    }
  }

  assert.equal(
    in22.length + entered.length - exited.length,
    in23.length,
    `${country} reconciliation failed!`
  );

  return {
    country,
    count22: in22.length,
    count23: in23.length,
    sites22,
    sites23,
    provCount22: provinces22.size,
    provCount23: provinces23.size,
    provinces22,
    provinces23,
    entered: entered.sort((a, b) => a.name.localeCompare(b.name)),
    exited: exited.sort((a, b) => a.name.localeCompare(b.name)),
    retained: retained.sort((a, b) => a.name.localeCompare(b.name))
  };
}

console.log("\n=== FOCUS MARKETS RECONCILIATION ===");
const stats = {};
for (const c of FOCUS) {
  const s = analyzeCountry(c);
  stats[c] = s;
  const pct = (((s.count23 - s.count22) / s.count22) * 100).toFixed(1);
  console.log(`\n--- ${c} ---`);
  console.log(`Suppliers: ${s.count22} -> ${s.count23} (${s.count23 - s.count22 >= 0 ? "+" : ""}${s.count23 - s.count22}, ${pct}%)`);
  console.log(`Active provinces/states: ${s.provCount22} -> ${s.provCount23}`);
  console.log(`Supplier-region sites: ${s.sites22} -> ${s.sites23}`);
  console.log(`Entered (+${s.entered.length}):`);
  for (const e of s.entered) console.log(`  + ${e.name} [${e.type}] -> ${e.regions23.join(", ")}`);
  console.log(`Exited (-${s.exited.length}):`);
  for (const e of s.exited) console.log(`  - ${e.name} [${e.type}] <- ${e.regions22.join(", ")}`);

  const provShifts = s.retained.filter((r) => r.added.length || r.removed.length);
  console.log(`Province/state shifts among retained (${provShifts.length}):`);
  for (const r of provShifts) {
    console.log(`  ~ ${r.name}: +[${r.added.join(", ")}] -[${r.removed.join(", ")}]`);
  }

  const allProvs = [...new Set([...s.provinces22.keys(), ...s.provinces23.keys()])].sort((a, b) => (s.provinces23.get(b) || 0) - (s.provinces23.get(a) || 0));
  console.log(`Top/changed provinces in ${c}:`);
  for (const p of allProvs) {
    const c22 = s.provinces22.get(p) || 0;
    const c23 = s.provinces23.get(p) || 0;
    if (c !== "China mainland" || c22 !== c23 || c23 >= 10) {
      console.log(`  ${p}: ${c22} -> ${c23} (${c23 - c22 >= 0 ? "+" : ""}${c23 - c22})`);
    }
  }
}

// Verify ground-truth benchmarks
assert.equal(stats["India"].count22, 14, "India FY22 must be 14");
assert.equal(stats["India"].count23, 14, "India FY23 must be 14");
assert.equal(stats["India"].provCount22, 5, "India FY22 states must be 5");
assert.equal(stats["India"].provCount23, 6, "India FY23 states must be 6");
assert.equal(stats["India"].entered.length, 3, "India entered must be 3");
assert.equal(stats["India"].exited.length, 3, "India exited must be 3");

assert.equal(stats["Vietnam"].count22, 25, "Vietnam FY22 must be 25");
assert.equal(stats["Vietnam"].count23, 35, "Vietnam FY23 must be 35");
assert.equal(stats["Vietnam"].sites22, 27, "Vietnam FY22 sites must be 27");
assert.equal(stats["Vietnam"].provCount22, 13, "Vietnam FY22 provinces/cities must be 13");
assert.equal(stats["Vietnam"].provCount23, 16, "Vietnam FY23 provinces/cities must be 16");
assert.equal(stats["Vietnam"].entered.length, 12, "Vietnam entered must be 12");
assert.equal(stats["Vietnam"].exited.length, 2, "Vietnam exited must be 2");

// Triple-hub & China+1 overlap
function comboStats(map) {
  const buckets = {
    chinaOnly: [],
    chinaVietnam: [],
    chinaIndia: [],
    tripleHub: [],
    vnOrInOnly: []
  };
  for (const [, s] of map) {
    const c = Boolean(s.locations["China mainland"]);
    const v = Boolean(s.locations["Vietnam"]);
    const i = Boolean(s.locations["India"]);
    if (c && v && i) buckets.tripleHub.push(s.name);
    else if (c && v) buckets.chinaVietnam.push(s.name);
    else if (c && i) buckets.chinaIndia.push(s.name);
    else if (c) buckets.chinaOnly.push(s.name);
    else if (v || i) buckets.vnOrInOnly.push(s.name);
  }
  return buckets;
}

const b22 = comboStats(map22);
const b23 = comboStats(map23);

console.log("\n=== CHINA+1 OVERLAP ===");
for (const k of Object.keys(b22)) {
  console.log(`${k}: ${b22[k].length} -> ${b23[k].length}`);
}
console.log("Triple-Hub FY22:", b22.tripleHub.sort().join(" | "));
console.log("Triple-Hub FY23:", b23.tripleHub.sort().join(" | "));

assert.equal(b22.tripleHub.length, 3, "Triple-Hub FY22 must be 3");
assert.equal(b23.tripleHub.length, 5, "Triple-Hub FY23 must be 5");

// Top 12 global countries
const countryCounts = new Map();
for (const s of DATA.fy2022) {
  for (const c of Object.keys(s.locations)) {
    const obj = countryCounts.get(c) || { c22: 0, c23: 0 };
    obj.c22++;
    countryCounts.set(c, obj);
  }
}
for (const s of DATA.fy2023) {
  for (const c of Object.keys(s.locations)) {
    const obj = countryCounts.get(c) || { c22: 0, c23: 0 };
    obj.c23++;
    countryCounts.set(c, obj);
  }
}
const topCountries = [...countryCounts.entries()].sort((a, b) => b[1].c23 - a[1].c23 || b[1].c22 - a[1].c22);
console.log("\n=== TOP 12 GLOBAL COUNTRIES ===");
for (const [c, v] of topCountries.slice(0, 12)) {
  console.log(`  ${c.padEnd(20)} ${String(v.c22).padStart(3)} -> ${String(v.c23).padStart(3)} (${v.c23 - v.c22 >= 0 ? "+" : ""}${v.c23 - v.c22})`);
}

// Export CSV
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
  "China FY22 Provinces",
  "China FY23 Provinces",
  "China Status",
  "Vietnam FY22 Provinces",
  "Vietnam FY23 Provinces",
  "Vietnam Status",
  "India FY22 States",
  "India FY23 States",
  "India Status",
  "FY23 Focus Market Footprint",
  "FY23 Total Countries"
];

function marketStatus(r22, r23, s22, s23) {
  if (!r22.length && !r23.length) return "No Presence";
  if (!r22.length && r23.length) return s22 ? "Entered (Expansion)" : "Entered (New to Apple)";
  if (r22.length && !r23.length) return s23 ? "Exited (Dropped Country)" : "Exited (Left Apple List)";
  const added = r23.filter((x) => !r22.includes(x)).length;
  const removed = r22.filter((x) => !r23.includes(x)).length;
  if (added && removed) return "Retained (Relocated/Shifted)";
  if (added) return "Retained (Expanded)";
  if (removed) return "Retained (Contracted)";
  return "Retained (Unchanged)";
}

const rows = [headers.map(csvEscape).join(",")];
const sortedAll = [...allKeys].sort((a, b) => displayName(a).localeCompare(displayName(b)));

for (const k of sortedAll) {
  const s22 = map22.get(k);
  const s23 = map23.get(k);
  const hasFocus = FOCUS.some((c) => s22?.locations[c]?.length || s23?.locations[c]?.length);
  if (!hasFocus) continue;

  const cn22 = s22?.locations["China mainland"] || [];
  const cn23 = s23?.locations["China mainland"] || [];
  const vn22 = s22?.locations["Vietnam"] || [];
  const vn23 = s23?.locations["Vietnam"] || [];
  const in22 = s22?.locations["India"] || [];
  const in23 = s23?.locations["India"] || [];

  const comboParts = [];
  if (cn23.length) comboParts.push("China");
  if (vn23.length) comboParts.push("Vietnam");
  if (in23.length) comboParts.push("India");

  rows.push([
    displayName(k),
    s22 ? "Present" : "Not Listed",
    s23 ? "Present" : "Not Listed",
    cn22.join("; "),
    cn23.join("; "),
    marketStatus(cn22, cn23, s22, s23),
    vn22.join("; "),
    vn23.join("; "),
    marketStatus(vn22, vn23, s22, s23),
    in22.join("; "),
    in23.join("; "),
    marketStatus(in22, in23, s22, s23),
    comboParts.length ? comboParts.join(" + ") : "Exited Focus Markets",
    s23 ? Object.keys(s23.locations).length : 0
  ].map(csvEscape).join(","));
}

const outPath = path.join(exportsDir, "apple_suppliers_fy22_fy23_comparison.csv");
fs.writeFileSync(outPath, rows.join("\n") + "\n", "utf8");
console.log(`\nALL ASSERTIONS PASSED. Exported ${rows.length - 1} suppliers to ${outPath}`);
