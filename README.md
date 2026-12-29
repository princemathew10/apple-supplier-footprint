# Apple Supplier Footprint Dashboard (FY2022 vs. FY2023)

**Live Interactive Dashboard:** https://princemathew10.github.io/apple-supplier-footprint/

An interactive, zero-dependency executive dashboard comparing Apple Inc.’s official **FY2022** and **FY2023 Supplier Lists** (each covering **98% of direct spend** worldwide) to quantify manufacturing footprint shifts across **China mainland, Vietnam, and India** — with full global context across all 188 (FY22) and 187 (FY23) unique suppliers.

Designed to open locally with zero build step (`index.html`), print cleanly as a landscape PDF brief, or publish in 60 seconds to **GitHub Pages** or **Netlify Drop** as a live portfolio link for Apple Operations, Global Supply Management (GSM), and Analytics applications.

---

## Verified Headline Metrics (FY2022 → FY2023)

| Metric | China mainland | Vietnam | India |
|---|---:|---:|---:|
| **Unique Suppliers** | `151 → 157` (**+6, +4.0%**) | `25 → 35` (**+10, +40.0%**) | `14 → 14` (**0, 0.0%**) |
| **Share of Global List** | `80.3% → 84.0%` | `13.3% → 18.7%` | `7.4% → 7.5%` |
| **Global Country Rank** | `#1 → #1` | `#5 → #4` *(overtook U.S. & S. Korea)* | `#10 → #11` |
| **Gross Entered / Exited** | `+18 / −12` | `+12 / −2` | `+3 / −3` *(21.4% churn)* |
| **Active Provinces / States / Cities** | `21 → 24` | `13 → 16` *(+Nam Dinh, Nghe An, Dong Nai)* | `5 → 6` *(+Haryana)* |
| **Supplier-Region Sites** | `276 → 285` (+3.3%) | `27 → 38` (+40.7%) | `14 → 14` (0.0%) |

### China+1 Multi-Hub Adoption
- **China + Vietnam:** `16 → 28` suppliers (**+75.0%**)
- **China only:** `121 → 116` suppliers (**−5**)
- **Triple-Hub (China + Vietnam + India):** `3 → 5` suppliers (**+66.7%**) — *Foxlink (Cheng Uei), Foxconn (Hon Hai), Lingyi iTech, Shenzhen YUTO Packaging, and Sunwoda Electronic*.

---

## Data Hygiene & Analytical Rigor
Every single row from `Apple-Supplier-List_2022.pdf` (pages 2–24) and `Apple-Supplier-List_2023.pdf` (pages 2–26) was structured verbatim into `data.js` and audited programmatically via `scripts/verify_data.mjs`:
- **Country normalization:** `Solvay S.A.` (FY2023, p. 21) listed `"Jiangsu China"` instead of `"China mainland"`.
- **Case-insensitive entity matching:** `QUALCOMM Incorporated` (FY22) matched to `Qualcomm Incorporated` (FY23).
- **Typo correction:** `Infineon Technologies AG` (FY2023, p. 9) listed `"Biejing"` → normalized to `"Beijing"`.
- **Municipal reclassification flagged:** 4 continuing suppliers (`Jabil`, `Rohm`, `Samsung Electro-Mechanics`, `Samsung SDI`) moved from `Hebei` (FY22) to `Tianjin` (FY23) alongside `Qualcomm` adding `Tianjin` — flagged as a reporting correction rather than physical relocation.
- **City vs. province granularity preserved:** `Intel` (`Chengdu`) and `Murata` (`Chengdu, Guangdong, Jiangsu`) in FY2023 are preserved verbatim alongside `Sichuan` entries.
- **Spin-off noted:** `LG Chem Limited` (FY22) vs. `LG Energy Solution` (FY23) are kept as separate PDF rows with a transparent methodology callout.

---

## Resume-Ready Bullet Points (Tailored for Apple Roles)

> **Option 1 — Supply Chain / Global Supply Management (GSM):**  
> Built an interactive executive dashboard analyzing Apple’s official FY2022 and FY2023 Supplier Lists (188 → 187 suppliers, 98% of direct spend), quantifying Vietnam’s +40% expansion (25 → 35 suppliers, overtaking the U.S. to rank #4 globally), China’s 84% anchor share (151 → 157), and 21.4% strategic churn in India (14 → 14, +Tata Electronics & TDK Haryana).

> **Option 2 — Business Intelligence / Data Analytics:**  
> Engineered an end-to-end, zero-dependency supplier intelligence dashboard (HTML/CSS/JS + pure SVG) with automated Node.js reconciliation checks across 173 focus-market suppliers, surfacing entity/reporting anomalies (e.g., Solvay `"China"` label, Infineon typo, and 4 suppliers reclassified from Hebei to Tianjin) and exporting audit-ready CSVs.

> **Option 3 — Operations / Strategy:**  
> Mapped Apple’s China+1 diversification trajectory using sub-national supplier-region data, demonstrating a 75% surge in China+Vietnam pairing (16 → 28 suppliers) and 67% growth in Triple-Hub suppliers operating simultaneously across China, Vietnam, and India (3 → 5).

---

## How to Run Locally or Share Live on Your Resume

### Open Locally
Simply double-click `index.html` in any modern browser — no server, build step, or internet connection required.

### Publish Free in 1 Minute (GitHub Pages)
1. Create a new public GitHub repository (e.g., `apple-supplier-footprint`).
2. Upload `index.html`, `styles.css`, `app.js`, `data.js`, `exports/`, and `README.md`.
3. Go to **Settings → Pages → Build and deployment → Source: Deploy from a branch**, select `main` / `/ (root)`, and click **Save**.
4. Share your live link (`https://princemathew10.github.io/apple-supplier-footprint/`) directly on your resume and LinkedIn.

### Publish Free in 10 Seconds (Netlify Drop)
Drag the project folder onto [app.netlify.com/drop](https://app.netlify.com/drop) to get an instant shareable HTTPS URL.

---

## Re-run Data Verification & CSV Export
```powershell
node scripts/verify_data.mjs
```
This validates dataset integrity, reconciles every count across China mainland, Vietnam, India, and Triple-Hub overlap, and regenerates `exports/apple_suppliers_fy22_fy23_comparison.csv`.

---

*Disclaimer: Independent portfolio project using publicly disclosed Apple Inc. Supplier Lists. Not affiliated with or endorsed by Apple Inc.*
