# Apple Global Supply Chain Realignment Dashboard (FY2022 vs. FY2023)

**Live Interactive Dashboard:** https://princemathew10.github.io/apple-supplier-footprint/

An interactive, zero-dependency executive dashboard analyzing **all 203 unique suppliers across 29 manufacturing countries** from Apple Inc.’s official **FY2022** and **FY2023 Supplier Lists** (each covering **98% of direct spend** worldwide).

### Core Analytical Thesis
Apple did **not** shrink or exit China between FY2022 and FY2023 — it **layered multi-hub redundancy** across Asia while trimming its U.S. supplier count:
- Unique global suppliers stayed virtually flat (`188 → 187`, `−1`), yet **supplier-country footprints grew `432 → 470` (+8.8%)**, **regional sites grew `710 → 761` (+7.2%)**, and **average countries per supplier rose `2.30 → 2.51`**.
- **China mainland** remained Apple’s #1 anchor (`151 → 157`, `+4.0%`, `84.0%` global share).

---

## Top 5 Countries With the Largest Change in Supplier Count (`|FY23 − FY22|`)

| Rank | Country | FY22 → FY23 | Net Change | % Change | Entries / Exits | Regional Sites |
|---:|---|---:|---:|---:|---:|---:|
| 1 | **Vietnam** | `25 → 35` | **+10** | +40.0% | `+12 / −2` | `27 → 38` |
| 2 | **South Korea** | `25 → 33` | **+8** | +32.0% | `+10 / −2` | `36 → 54` (+50.0%) |
| 3 | **Taiwan** | `41 → 48` | **+7** | +17.1% | `+14 / −7` | `41 → 48` |
| 4* | **Thailand** | `18 → 24` | **+6** | +33.3% | `+6 / 0` (100% retention) | `28 → 38` |
| 5* | **United States** | `32 → 26` | **−6** | −18.8% | `+2 / −8` | `63 → 62` |

*\*Three countries tied at `|±6|`: **China mainland** (`151 → 157`, `+6`, `+4.0%`) also tied Thailand and the U.S. The live dashboard includes an interactive tie-break toggle between **% Impact** (Thailand & U.S.) and **Market Scale** (China mainland & U.S.).*

---

## Regional Bloc Realignment (FY2022 → FY2023)

| Regional Bloc | Footprints (Supplier-Country Pairs) | Unique Suppliers | Regional Sites |
|---|---:|---:|---:|
| **Greater China** *(China + Taiwan)* | `192 → 205` (+6.8%) | `163 → 169` | `317 → 333` |
| **Southeast Asia (ASEAN)** | `98 → 120` (**+22.4%**) | `64 → 74` | `124 → 153` (+23.4%) |
| **Northeast Asia** *(JP & KR)* | `69 → 75` (+8.7%) | `61 → 64` | `160 → 162` |
| **North America** *(U.S., MX, CR)* | `35 → 30` (**−14.3%**) | `33 → 28` | `66 → 67` |
| **Europe & EMEA** | `24 → 26` (+8.3%) | `16 → 15` | `29 → 32` |
| **South Asia (India)** | `14 → 14` (0.0%) | `14 → 14` | `14 → 14` *(21.4% churn)* |

---

## Resume-Ready Bullet Points (Tailored for Apple Roles)

> **Option 1 — Supply Chain / Global Supply Management (GSM):**  
> Analyzed Apple’s official FY2022 and FY2023 Supplier Lists (188 → 187 suppliers, 98% of direct spend, 29 countries), uncovering an +8.8% surge in global multi-hub layering (432 → 470 footprints) led by Vietnam (+10), South Korea (+8, +50% sites), Taiwan (+7), and Thailand (+6, zero exits) alongside a −18.8% U.S. supplier contraction (32 → 26).

> **Option 2 — Business Intelligence / Data Analytics:**  
> Built a zero-dependency interactive executive dashboard (HTML/CSS/JS + pure SVG) with automated Node.js reconciliation checks across all 203 unique suppliers and 29 countries, flagging reporting anomalies (Solvay `"China"` label, Infineon typo, and 4 suppliers reclassified from Hebei to Tianjin) and exporting audit-ready global CSVs.

> **Option 3 — Operations / Strategy:**  
> Quantified Apple’s China+1 shift across regional blocs — showing ASEAN footprints jumping +22.4% (98 → 120), China mainland holding 84.0% anchor share (151 → 157), and Triple-Hub suppliers (China + Vietnam + India) growing +66.7% (3 → 5).

---

## Verification & Local Usage
- **Open locally:** Double-click `index.html` in any modern browser.
- **Re-run global audit & regenerate CSV:**
  ```powershell
  node scripts/verify_data.mjs
  ```
- **Live Portfolio Link:** https://princemathew10.github.io/apple-supplier-footprint/

*Disclaimer: Independent portfolio project using publicly disclosed Apple Inc. Supplier Lists. Not affiliated with or endorsed by Apple Inc.*
