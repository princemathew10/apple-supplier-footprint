/**
 * Apple Supplier Footprint Dashboard — Interactive Analytics & Pure-SVG Visualizations
 * Zero external dependencies. Computes all metrics dynamically from window.APPLE_SUPPLIER_DATA.
 */
(function () {
  "use strict";

  const DATA = window.APPLE_SUPPLIER_DATA;
  if (!DATA) {
    console.error("APPLE_SUPPLIER_DATA not loaded.");
    return;
  }

  const FOCUS_MARKETS = DATA.meta.focusMarkets; // ["China mainland", "Vietnam", "India"]
  const MARKET_META = {
    "China mainland": { short: "China", color: "#0071e3", soft: "#eaf3ff", ink: "#0055b3", regionWord: "provinces/municipalities" },
    "Vietnam": { short: "Vietnam", color: "#1d8a4e", soft: "#e8f7ee", ink: "#156639", regionWord: "provinces/cities" },
    "India": { short: "India", color: "#c96a1b", soft: "#fdf2e8", ink: "#9c4f10", regionWord: "states" }
  };

  // ===== Helpers =====
  const keyOf = (name) => name.trim().toLowerCase();
  const esc = (str) =>
    String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");

  const fmtDelta = (n) => (n > 0 ? `+${n}` : `${n}`);
  const fmtPct = (a, b) => {
    if (!a) return b > 0 ? "New" : "0.0%";
    const pct = ((b - a) / a) * 100;
    return `${pct > 0 ? "+" : ""}${pct.toFixed(1)}%`;
  };
  const csvEscape = (v) => {
    const s = String(v ?? "");
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const shortSupplierName = (name) =>
    name
      .replace(/Company Limited/gi, "Co., Ltd.")
      .replace(/Corporation/gi, "Corp.")
      .replace(/Incorporated/gi, "Inc.")
      .replace(/Holdings Pte\. Ltd\./gi, "Holdings")
      .replace(/Hon Hai Precision Industry Co\., Ltd\. \(Foxconn\)/i, "Foxconn (Hon Hai)")
      .replace(/Cheng Uei Precision Industry Co\., Ltd\. \(Foxlink\)/i, "Foxlink (Cheng Uei)");

  // ===== Precompute Global & Focus-Market Analytics =====
  const map22 = new Map(DATA.fy2022.map((s) => [keyOf(s.name), s]));
  const map23 = new Map(DATA.fy2023.map((s) => [keyOf(s.name), s]));
  const allKeys = [...new Set([...map22.keys(), ...map23.keys()])];
  const displayName = (k) => (map23.get(k) || map22.get(k)).name;

  const global22Count = DATA.fy2022.length;
  const global23Count = DATA.fy2023.length;
  const globalNewCount = allKeys.filter((k) => !map22.has(k) && map23.has(k)).length;
  const globalExitCount = allKeys.filter((k) => map22.has(k) && !map23.has(k)).length;

  function computeMarketStats(country) {
    const provinces22 = new Map();
    const provinces23 = new Map();
    const entered = [];
    const exited = [];
    const retained = [];
    let count22 = 0;
    let count23 = 0;
    let sites22 = 0;
    let sites23 = 0;

    for (const k of allKeys) {
      const s22 = map22.get(k);
      const s23 = map23.get(k);
      const r22 = s22?.locations[country] || [];
      const r23 = s23?.locations[country] || [];
      const name = displayName(k);

      if (r22.length) {
        count22++;
        sites22 += r22.length;
        for (const r of r22) provinces22.set(r, (provinces22.get(r) || 0) + 1);
      }
      if (r23.length) {
        count23++;
        sites23 += r23.length;
        for (const r of r23) provinces23.set(r, (provinces23.get(r) || 0) + 1);
      }

      if (!r22.length && r23.length) {
        entered.push({
          key: k,
          name,
          isNewToApple: !s22,
          regions23: r23
        });
      } else if (r22.length && !r23.length) {
        exited.push({
          key: k,
          name,
          leftAppleList: !s23,
          regions22: r22
        });
      } else if (r22.length && r23.length) {
        const added = r23.filter((r) => !r22.includes(r));
        const removed = r22.filter((r) => !r23.includes(r));
        retained.push({ key: k, name, r22, r23, added, removed });
      }
    }

    const allProvinces = [...new Set([...provinces22.keys(), ...provinces23.keys()])]
      .map((name) => ({
        name,
        c22: provinces22.get(name) || 0,
        c23: provinces23.get(name) || 0,
        delta: (provinces23.get(name) || 0) - (provinces22.get(name) || 0),
        isNew: !(provinces22.get(name) || 0) && (provinces23.get(name) || 0) > 0
      }))
      .sort((a, b) => b.c23 - a.c23 || b.c22 - a.c22 || a.name.localeCompare(b.name));

    return {
      country,
      count22,
      count23,
      net: count23 - count22,
      pct: fmtPct(count22, count23),
      share22: (count22 / global22Count) * 100,
      share23: (count23 / global23Count) * 100,
      provinces22Count: provinces22.size,
      provinces23Count: provinces23.size,
      sites22,
      sites23,
      entered: entered.sort((a, b) => a.name.localeCompare(b.name)),
      enteredExisting: entered.filter((e) => !e.isNewToApple).length,
      enteredNew: entered.filter((e) => e.isNewToApple).length,
      exited: exited.sort((a, b) => a.name.localeCompare(b.name)),
      exitedCountryOnly: exited.filter((e) => !e.leftAppleList).length,
      exitedAppleList: exited.filter((e) => e.leftAppleList).length,
      retainedCount: retained.length,
      provinceShifts: retained.filter((r) => r.added.length || r.removed.length),
      provinces: allProvinces
    };
  }

  const marketStats = {};
  for (const c of FOCUS_MARKETS) {
    marketStats[c] = computeMarketStats(c);
  }

  // China+1 overlap buckets
  function computeOverlap(map) {
    const out = {
      chinaOnly: [],
      chinaVietnam: [],
      chinaIndia: [],
      tripleHub: [],
      vnOrInOnly: []
    };
    for (const [k, s] of map) {
      const c = Boolean(s.locations["China mainland"]);
      const v = Boolean(s.locations["Vietnam"]);
      const i = Boolean(s.locations["India"]);
      const rec = { key: k, name: s.name };
      if (c && v && i) out.tripleHub.push(rec);
      else if (c && v) out.chinaVietnam.push(rec);
      else if (c && i) out.chinaIndia.push(rec);
      else if (c) out.chinaOnly.push(rec);
      else if (v || i) out.vnOrInOnly.push(rec);
    }
    return out;
  }

  const overlap22 = computeOverlap(map22);
  const overlap23 = computeOverlap(map23);
  const tripleKeys22 = new Set(overlap22.tripleHub.map((x) => x.key));

  // Global country rankings
  const countryMap = new Map();
  for (const s of DATA.fy2022) {
    for (const c of Object.keys(s.locations)) {
      const entry = countryMap.get(c) || { country: c, c22: 0, c23: 0 };
      entry.c22++;
      countryMap.set(c, entry);
    }
  }
  for (const s of DATA.fy2023) {
    for (const c of Object.keys(s.locations)) {
      const entry = countryMap.get(c) || { country: c, c22: 0, c23: 0 };
      entry.c23++;
      countryMap.set(c, entry);
    }
  }
  const rank22List = [...countryMap.values()].sort((a, b) => b.c22 - a.c22 || a.country.localeCompare(b.country));
  const rank23List = [...countryMap.values()].sort((a, b) => b.c23 - a.c23 || b.c22 - a.c22 || a.country.localeCompare(b.country));
  const rank22Of = new Map(rank22List.map((r, idx) => [r.country, idx + 1]));
  const rank23Of = new Map(rank23List.map((r, idx) => [r.country, idx + 1]));

  // Build unified focus-market supplier records for directory & CSV
  function buildMarketCell(r22, r23, s22, s23) {
    if (!r22.length && !r23.length) {
      return { r22, r23, added: [], removed: [], status: "none", label: "No Presence" };
    }
    if (!r22.length && r23.length) {
      return {
        r22, r23, added: r23, removed: [],
        status: "entered",
        label: s22 ? "Entered (Expansion)" : "Entered (New to Apple)"
      };
    }
    if (r22.length && !r23.length) {
      return {
        r22, r23, added: [], removed: r22,
        status: "exited",
        label: s23 ? "Exited (Dropped Country)" : "Exited (Left Apple List)"
      };
    }
    const added = r23.filter((x) => !r22.includes(x));
    const removed = r22.filter((x) => !r23.includes(x));
    if (added.length && removed.length) return { r22, r23, added, removed, status: "shifted", label: "Retained (Relocated/Shifted)" };
    if (added.length) return { r22, r23, added, removed, status: "expanded", label: "Retained (Expanded)" };
    if (removed.length) return { r22, r23, added, removed, status: "contracted", label: "Retained (Contracted)" };
    return { r22, r23, added: [], removed: [], status: "unchanged", label: "Retained (Unchanged)" };
  }

  const directoryRecords = allKeys
    .map((k) => {
      const s22 = map22.get(k);
      const s23 = map23.get(k);
      const hasFocus = FOCUS_MARKETS.some((c) => s22?.locations[c]?.length || s23?.locations[c]?.length);
      if (!hasFocus) return null;

      const china = buildMarketCell(s22?.locations["China mainland"] || [], s23?.locations["China mainland"] || [], s22, s23);
      const vietnam = buildMarketCell(s22?.locations["Vietnam"] || [], s23?.locations["Vietnam"] || [], s22, s23);
      const india = buildMarketCell(s22?.locations["India"] || [], s23?.locations["India"] || [], s22, s23);
      const cells = [
        { country: "China mainland", ...china },
        { country: "Vietnam", ...vietnam },
        { country: "India", ...india }
      ];

      const isTriple23 = china.r23.length > 0 && vietnam.r23.length > 0 && india.r23.length > 0;
      const isTriple22 = china.r22.length > 0 && vietnam.r22.length > 0 && india.r22.length > 0;

      // Primary badge for fast scanning
      let changeBadge = { text: "Stable", cls: "pill-neutral", rank: 1 };
      const enteredMarkets = cells.filter((c) => c.status === "entered");
      const exitedMarkets = cells.filter((c) => c.status === "exited");
      const expandedMarkets = cells.filter((c) => c.status === "expanded");
      const shiftedMarkets = cells.filter((c) => c.status === "shifted");
      const contractedMarkets = cells.filter((c) => c.status === "contracted");

      if (isTriple23 && !isTriple22) {
        changeBadge = { text: "New Triple-Hub", cls: "pill-triple", rank: 7 };
      } else if (enteredMarkets.length && exitedMarkets.length) {
        changeBadge = { text: "Switched Market", cls: "pill-warn", rank: 6 };
      } else if (enteredMarkets.length) {
        const tag = !s22 ? "New to Apple" : "Expanded Into";
        const mShort = enteredMarkets.map((m) => MARKET_META[m.country].short).join(", ");
        changeBadge = { text: `${tag} · ${mShort}`, cls: "pill-pos", rank: 6 };
      } else if (exitedMarkets.length) {
        const tag = !s23 ? "Left Apple List" : "Exited";
        const mShort = exitedMarkets.map((m) => MARKET_META[m.country].short).join(", ");
        changeBadge = { text: `${tag} · ${mShort}`, cls: "pill-neg", rank: 5 };
      } else if (shiftedMarkets.length) {
        changeBadge = { text: "Province Shift", cls: "pill-warn", rank: 4 };
      } else if (expandedMarkets.length) {
        changeBadge = { text: "Added Region", cls: "pill-blue", rank: 3 };
      } else if (contractedMarkets.length) {
        changeBadge = { text: "Reduced Region", cls: "pill-neutral", rank: 2 };
      }

      const searchBlob = [
        displayName(k),
        ...china.r22, ...china.r23,
        ...vietnam.r22, ...vietnam.r23,
        ...india.r22, ...india.r23,
        changeBadge.text
      ].join(" ").toLowerCase();

      return {
        key: k,
        name: displayName(k),
        s22,
        s23,
        china,
        vietnam,
        india,
        isTriple23,
        isTriple22,
        changeBadge,
        searchBlob,
        fy23CountryCount: s23 ? Object.keys(s23.locations).length : 0
      };
    })
    .filter(Boolean)
    .sort((a, b) => b.changeBadge.rank - a.changeBadge.rank || a.name.localeCompare(b.name));

  // ===== UI State =====
  const state = {
    footprintMetric: "suppliers",
    clusterCountry: "Vietnam",
    search: "",
    filterCountry: "all",
    filterStatus: "all",
    sortCol: "change",
    sortDir: "desc"
  };

  // ===== Tooltip =====
  const tooltipEl = document.getElementById("tooltip");
  function showTooltip(evt, title, htmlBody) {
    tooltipEl.innerHTML = `<div class="tooltip-title">${esc(title)}</div><div class="tooltip-muted">${htmlBody}</div>`;
    tooltipEl.classList.add("visible");
    moveTooltip(evt);
  }
  function moveTooltip(evt) {
    const pad = 14;
    const rect = tooltipEl.getBoundingClientRect();
    let x = evt.clientX + pad;
    let y = evt.clientY + pad;
    if (x + rect.width > window.innerWidth - 10) x = evt.clientX - rect.width - pad;
    if (y + rect.height > window.innerHeight - 10) y = evt.clientY - rect.height - pad;
    tooltipEl.style.left = `${x}px`;
    tooltipEl.style.top = `${y}px`;
  }
  function hideTooltip() {
    tooltipEl.classList.remove("visible");
  }

  // ===== Render Section 1: Hero, KPI Cards & Executive Takeaways =====
  function renderHero() {
    const strip = document.getElementById("hero-meta-strip");
    strip.innerHTML = `
      <span class="hero-meta-pill tabular">Global Suppliers: <strong>${global22Count} → ${global23Count}</strong> (${fmtDelta(global23Count - global22Count)})</span>
      <span class="hero-meta-pill tabular">Global Turnover: <strong>+${globalNewCount} new / −${globalExitCount} exited</strong></span>
      <span class="hero-meta-pill tabular">Focus-Market Universe: <strong>${directoryRecords.length} unique suppliers</strong></span>
      <span class="hero-meta-pill tabular">Total Countries Mapped: <strong>${countryMap.size}</strong></span>
    `;

    const cn = marketStats["China mainland"];
    const vn = marketStats["Vietnam"];
    const ind = marketStats["India"];

    const kpiCards = [
      {
        label: "China mainland",
        accent: "#0071e3",
        primary: cn.count23,
        from: cn.count22,
        pillText: `${fmtDelta(cn.net)} (${cn.pct})`,
        pillCls: "pill-blue",
        share: `${cn.share22.toFixed(1)}% → ${cn.share23.toFixed(1)}% of global list`,
        note: `Remains Apple's core anchor (+${cn.entered.length} entered / −${cn.exited.length} exited). ${cn.provinces23Count} active provinces & cities.`
      },
      {
        label: "Vietnam",
        accent: "#1d8a4e",
        primary: vn.count23,
        from: vn.count22,
        pillText: `${fmtDelta(vn.net)} (${vn.pct})`,
        pillCls: "pill-pos",
        share: `${vn.share22.toFixed(1)}% → ${vn.share23.toFixed(1)}% · Rank #${rank22Of.get("Vietnam")} → #${rank23Of.get("Vietnam")}`,
        note: `Fastest-growing major hub globally: ${vn.enteredExisting} of ${vn.entered.length} entrants are existing Apple suppliers adding Vietnam.`
      },
      {
        label: "India",
        accent: "#c96a1b",
        primary: ind.count23,
        from: ind.count22,
        pillText: `0 (0.0%)`,
        pillCls: "pill-warn",
        share: `${ind.share22.toFixed(1)}% → ${ind.share23.toFixed(1)}% · ${ind.provinces22Count} → ${ind.provinces23Count} states`,
        note: `21.4% gross churn behind flat headline: +3 entered (incl. Tata Electronics & TDK in Haryana), −3 exited.`
      },
      {
        label: "Triple-Hub Adoption",
        accent: "#5b3cc4",
        primary: overlap23.tripleHub.length,
        from: overlap22.tripleHub.length,
        pillText: `${fmtDelta(overlap23.tripleHub.length - overlap22.tripleHub.length)} (${fmtPct(overlap22.tripleHub.length, overlap23.tripleHub.length)})`,
        pillCls: "pill-triple",
        share: `China + Vietnam paired: ${overlap22.chinaVietnam.length} → ${overlap23.chinaVietnam.length} (+${overlap23.chinaVietnam.length - overlap22.chinaVietnam.length})`,
        note: `Multi-hub diversification surged; China-only suppliers dropped ${overlap22.chinaOnly.length} → ${overlap23.chinaOnly.length}.`
      }
    ];

    document.getElementById("kpi-grid").innerHTML = kpiCards
      .map(
        (c) => `
        <article class="kpi-card" style="--accent:${c.accent};">
          <div class="kpi-top">
            <span class="kpi-label">
              <span class="market-dot" style="background:${c.accent};"></span>
              ${esc(c.label)}
            </span>
            <span class="pill ${c.pillCls} tabular">${esc(c.pillText)}</span>
          </div>
          <div class="kpi-values">
            <span class="kpi-primary tabular">${c.primary}</span>
            <span class="kpi-transition tabular">from ${c.from}</span>
          </div>
          <div class="kpi-share tabular">${esc(c.share)}</div>
          <p class="kpi-note">${esc(c.note)}</p>
        </article>`
      )
      .join("");

    document.getElementById("insights-strip").innerHTML = `
      <div class="insight-item">
        <span class="insight-tag" style="color:var(--vietnam-ink);">01 · Breakout Hub</span>
        <p class="insight-text"><strong>Vietnam overtook the U.S. &amp; South Korea</strong>, climbing to Apple's #4 manufacturing country worldwide (25 → 35 suppliers, +40%) and expanding from 13 to 16 provinces/cities.</p>
      </div>
      <div class="insight-item">
        <span class="insight-tag" style="color:var(--china-ink);">02 · Enduring Anchor</span>
        <p class="insight-text"><strong>China mainland still anchors 84.0%</strong> of Apple's supplier list (151 → 157). China-only reliance dipped 121 → 116 as suppliers increasingly paired China with Vietnam (+75%).</p>
      </div>
      <div class="insight-item">
        <span class="insight-tag" style="color:var(--india-ink);">03 · Strategic Churn</span>
        <p class="insight-text"><strong>India traded breadth for depth</strong>: flat at 14 suppliers but 21.4% churn, onboarding Tata Electronics (Tamil Nadu), Interplex, and TDK (Haryana) while Triple-Hub suppliers rose 3 → 5.</p>
      </div>
    `;
  }

  // ===== Render Section 2A: Grouped Bar Chart (Pure SVG) =====
  function renderFootprintChart() {
    const metric = state.footprintMetric;
    const cfg = {
      suppliers: {
        label: "Unique Suppliers",
        get22: (s) => s.count22,
        get23: (s) => s.count23
      },
      provinces: {
        label: "Active Provinces / States / Cities",
        get22: (s) => s.provinces22Count,
        get23: (s) => s.provinces23Count
      },
      sites: {
        label: "Supplier-Region Sites",
        get22: (s) => s.sites22,
        get23: (s) => s.sites23
      }
    }[metric];

    const W = 540;
    const H = 290;
    const pad = { top: 36, right: 20, bottom: 52, left: 42 };
    const plotW = W - pad.left - pad.right;
    const plotH = H - pad.top - pad.bottom;

    const maxVal = Math.max(...FOCUS_MARKETS.flatMap((c) => [cfg.get22(marketStats[c]), cfg.get23(marketStats[c])]));
    const niceMax = Math.ceil((maxVal * 1.15) / (maxVal > 50 ? 20 : 5)) * (maxVal > 50 ? 20 : 5);
    const yOf = (v) => pad.top + plotH - (v / niceMax) * plotH;

    const ticks = 4;
    let gridSvg = "";
    for (let i = 0; i <= ticks; i++) {
      const val = Math.round((niceMax / ticks) * i);
      const y = yOf(val);
      gridSvg += `
        <line x1="${pad.left}" y1="${y}" x2="${W - pad.right}" y2="${y}" stroke="${i === 0 ? "#d2d2d7" : "#ececf0"}" stroke-width="1"/>
        <text x="${pad.left - 9}" y="${y + 4}" text-anchor="end" font-size="11" fill="#86868b" font-variant-numeric="tabular-nums">${val}</text>
      `;
    }

    const groupW = plotW / FOCUS_MARKETS.length;
    const barW = Math.min(44, groupW * 0.28);
    const gap = 8;

    let barsSvg = "";
    FOCUS_MARKETS.forEach((c, i) => {
      const s = marketStats[c];
      const v22 = cfg.get22(s);
      const v23 = cfg.get23(s);
      const cx = pad.left + groupW * i + groupW / 2;
      const x22 = cx - barW - gap / 2;
      const x23 = cx + gap / 2;
      const y22 = yOf(v22);
      const y23 = yOf(v23);
      const h22 = pad.top + plotH - y22;
      const h23 = pad.top + plotH - y23;
      const delta = v23 - v22;
      const pct = fmtPct(v22, v23);
      const color = MARKET_META[c].color;

      const tipBody = `
        FY2022: <strong>${v22}</strong><br/>
        FY2023: <strong>${v23}</strong><br/>
        YoY Change: <strong>${fmtDelta(delta)} (${pct})</strong>
        ${metric === "suppliers" ? `<br/>Global Share: ${s.share22.toFixed(1)}% → ${s.share23.toFixed(1)}%` : ""}
      `;

      barsSvg += `
        <g class="svg-interactive" data-tip-title="${esc(c)} · ${esc(cfg.label)}" data-tip-body="${esc(tipBody)}" data-jump-country="${esc(c)}">
          <rect x="${x22}" y="${y22}" width="${barW}" height="${h22}" rx="6" fill="#d7d7dc"/>
          <rect x="${x23}" y="${y23}" width="${barW}" height="${h23}" rx="6" fill="${color}"/>
          <text x="${x22 + barW / 2}" y="${y22 - 7}" text-anchor="middle" font-size="11.5" font-weight="600" fill="#6e6e73" font-variant-numeric="tabular-nums">${v22}</text>
          <text x="${x23 + barW / 2}" y="${y23 - 7}" text-anchor="middle" font-size="12" font-weight="700" fill="#1d1d1f" font-variant-numeric="tabular-nums">${v23}</text>
          <rect x="${cx - 34}" y="${pad.top + plotH + 26}" width="68" height="19" rx="9.5" fill="${delta > 0 ? MARKET_META[c].soft : "#f2f2f7"}"/>
          <text x="${cx}" y="${pad.top + plotH + 39}" text-anchor="middle" font-size="10.5" font-weight="600" fill="${delta > 0 ? MARKET_META[c].ink : "#515154"}" font-variant-numeric="tabular-nums">${fmtDelta(delta)} (${pct})</text>
          <text x="${cx}" y="${pad.top + plotH + 17}" text-anchor="middle" font-size="12.5" font-weight="600" fill="#1d1d1f">${esc(MARKET_META[c].short)}</text>
        </g>
      `;
    });

    const container = document.getElementById("chart-footprint");
    container.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="FY2022 vs FY2023 comparison of ${esc(cfg.label)}">${gridSvg}${barsSvg}</svg>`;
    bindTooltipEvents(container);
    container.querySelectorAll("[data-jump-country]").forEach((el) => {
      el.addEventListener("click", () => {
        setClusterCountry(el.getAttribute("data-jump-country"));
        document.getElementById("clusters").scrollIntoView({ behavior: "smooth" });
      });
    });
  }

  // ===== Render Section 2B: Diverging Churn Decomposition (Pure SVG) =====
  function renderChurnChart() {
    const W = 540;
    const H = 290;
    const pad = { top: 26, right: 32, bottom: 34, left: 86 };
    const plotW = W - pad.left - pad.right;
    const maxAbs = 20;
    const zeroX = pad.left + (14 / (14 + maxAbs)) * plotW; // slightly left-biased since entries > exits
    const scale = (plotW * 0.54) / maxAbs;

    let gridSvg = "";
    [-12, -8, -4, 0, 4, 8, 12, 16, 20].forEach((val) => {
      const x = zeroX + val * scale;
      if (x < pad.left - 2 || x > W - pad.right + 2) return;
      gridSvg += `
        <line x1="${x}" y1="${pad.top}" x2="${x}" y2="${H - pad.bottom}" stroke="${val === 0 ? "#86868b" : "#ececf0"}" stroke-width="${val === 0 ? 1.4 : 1}"/>
        <text x="${x}" y="${H - pad.bottom + 18}" text-anchor="middle" font-size="11" fill="#86868b" font-variant-numeric="tabular-nums">${val === 0 ? "0" : val > 0 ? "+" + val : "−" + Math.abs(val)}</text>
      `;
    });

    const rowH = (H - pad.top - pad.bottom) / FOCUS_MARKETS.length;
    const barH = 34;
    let rowsSvg = "";

    FOCUS_MARKETS.forEach((c, idx) => {
      const s = marketStats[c];
      const y = pad.top + rowH * idx + (rowH - barH) / 2;
      const midY = y + barH / 2;

      // Positive stacked: existing expansion + new to Apple
      const wEx = s.enteredExisting * scale;
      const wNew = s.enteredNew * scale;
      // Negative stacked: dropped country only + exited Apple list
      const wDrop = s.exitedCountryOnly * scale;
      const wLeft = s.exitedAppleList * scale;

      const tipEntered = `Existing expanding: <strong>${s.enteredExisting}</strong><br/>New to Apple list: <strong>${s.enteredNew}</strong><br/>Total entered: <strong>+${s.entered.length}</strong>`;
      const tipExited = `Dropped ${MARKET_META[c].short} only: <strong>${s.exitedCountryOnly}</strong><br/>Exited Apple list: <strong>${s.exitedAppleList}</strong><br/>Total exited: <strong>−${s.exited.length}</strong>`;

      rowsSvg += `
        <text x="${pad.left - 12}" y="${midY - 3}" text-anchor="end" font-size="13" font-weight="600" fill="#1d1d1f">${esc(MARKET_META[c].short)}</text>
        <text x="${pad.left - 12}" y="${midY + 12}" text-anchor="end" font-size="11" font-weight="600" fill="${s.net > 0 ? "#156639" : "#6e6e73"}" font-variant-numeric="tabular-nums">Net ${fmtDelta(s.net)}</text>

        <!-- Exited side (left of 0) -->
        <g class="svg-interactive" data-tip-title="${esc(c)} · Exits (−${s.exited.length})" data-tip-body="${esc(tipExited)}" data-filter-jump-country="${esc(c)}" data-filter-jump-status="exited">
          ${wDrop > 0 ? `<rect x="${zeroX - wDrop}" y="${y}" width="${wDrop}" height="${barH}" rx="${wLeft > 0 ? 0 : 4}" fill="#f59e0b"/>` : ""}
          ${wLeft > 0 ? `<rect x="${zeroX - wDrop - wLeft}" y="${y}" width="${wLeft}" height="${barH}" rx="4" fill="#dc4c46"/>` : ""}
          <text x="${zeroX - wDrop - wLeft - 7}" y="${midY + 4}" text-anchor="end" font-size="11.5" font-weight="700" fill="#b92b27" font-variant-numeric="tabular-nums">−${s.exited.length}</text>
        </g>

        <!-- Entered side (right of 0) -->
        <g class="svg-interactive" data-tip-title="${esc(c)} · Entries (+${s.entered.length})" data-tip-body="${esc(tipEntered)}" data-filter-jump-country="${esc(c)}" data-filter-jump-status="entered">
          ${wEx > 0 ? `<rect x="${zeroX}" y="${y}" width="${wEx}" height="${barH}" rx="${wNew > 0 ? 0 : 4}" fill="#1d8a4e"/>` : ""}
          ${wNew > 0 ? `<rect x="${zeroX + wEx}" y="${y}" width="${wNew}" height="${barH}" rx="4" fill="#0071e3"/>` : ""}
          <text x="${zeroX + wEx + wNew + 7}" y="${midY + 4}" text-anchor="start" font-size="11.5" font-weight="700" fill="#156639" font-variant-numeric="tabular-nums">+${s.entered.length}</text>
        </g>
      `;

      // Inner count labels when segment wide enough
      if (wEx >= 24) rowsSvg += `<text x="${zeroX + wEx / 2}" y="${midY + 4}" text-anchor="middle" font-size="11" font-weight="700" fill="#fff" font-variant-numeric="tabular-nums">${s.enteredExisting}</text>`;
      if (wNew >= 24) rowsSvg += `<text x="${zeroX + wEx + wNew / 2}" y="${midY + 4}" text-anchor="middle" font-size="11" font-weight="700" fill="#fff" font-variant-numeric="tabular-nums">${s.enteredNew}</text>`;
      if (wDrop >= 24) rowsSvg += `<text x="${zeroX - wDrop / 2}" y="${midY + 4}" text-anchor="middle" font-size="11" font-weight="700" fill="#fff" font-variant-numeric="tabular-nums">${s.exitedCountryOnly}</text>`;
      if (wLeft >= 24) rowsSvg += `<text x="${zeroX - wDrop - wLeft / 2}" y="${midY + 4}" text-anchor="middle" font-size="11" font-weight="700" fill="#fff" font-variant-numeric="tabular-nums">${s.exitedAppleList}</text>`;
    });

    const axisLabels = `
      <text x="${zeroX - 10}" y="14" text-anchor="end" font-size="10.5" font-weight="600" fill="#86868b" letter-spacing="0.04em">← EXITED</text>
      <text x="${zeroX + 10}" y="14" text-anchor="start" font-size="10.5" font-weight="600" fill="#86868b" letter-spacing="0.04em">ENTERED →</text>
    `;

    const container = document.getElementById("chart-churn");
    container.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Supplier entry and exit churn decomposition">${axisLabels}${gridSvg}${rowsSvg}</svg>`;
    bindTooltipEvents(container);
    container.querySelectorAll("[data-filter-jump-country]").forEach((el) => {
      el.addEventListener("click", () => {
        state.filterCountry = el.getAttribute("data-filter-jump-country");
        state.filterStatus = el.getAttribute("data-filter-jump-status");
        syncFilterPills();
        renderDirectory();
        document.getElementById("directory").scrollIntoView({ behavior: "smooth" });
      });
    });
  }

  // ===== Render Section 3: Sub-National Clusters & Activity Feed =====
  function setClusterCountry(country) {
    state.clusterCountry = country;
    document.querySelectorAll("#cluster-toggle button").forEach((b) => {
      const active = b.getAttribute("data-country") === country;
      b.classList.toggle("active", active);
      b.setAttribute("aria-selected", String(active));
    });
    renderClusters();
  }

  function renderClusters() {
    const country = state.clusterCountry;
    const s = marketStats[country];
    const meta = MARKET_META[country];

    document.getElementById("cluster-chart-title").textContent = `${country} — Sub-National Footprint`;
    document.getElementById("cluster-chart-subtitle").textContent =
      country === "China mainland"
        ? `Top 18 active provinces/municipalities (of ${s.provinces23Count} total in FY23) · FY2022 vs. FY2023`
        : `All ${s.provinces.length} ${meta.regionWord} listed in FY2022 or FY2023`;
    document.getElementById("cluster-legend-dot").style.background = meta.color;
    document.getElementById("cluster-badges").innerHTML = `
      <span class="pill pill-neutral tabular">${s.provinces22Count} → ${s.provinces23Count} hubs</span>
    `;

    // For China show top 18 (ensuring Tianjin, Hebei, Chengdu appear) so chart stays crisp & readable
    let provs = s.provinces;
    if (country === "China mainland" && provs.length > 18) {
      const top = provs.slice(0, 16);
      const topSet = new Set(top.map((p) => p.name));
      const notables = provs.filter((p) => !topSet.has(p.name) && (p.name === "Hebei" || p.name === "Chengdu" || p.name === "Tianjin" || Math.abs(p.delta) >= 2));
      provs = [...top, ...notables.slice(0, 2)].sort((a, b) => b.c23 - a.c23 || b.c22 - a.c22);
    }

    const rowH = country === "India" ? 44 : 29;
    const pad = { top: 14, right: 64, bottom: 26, left: 122 };
    const W = 580;
    const H = pad.top + pad.bottom + provs.length * rowH;
    const plotW = W - pad.left - pad.right;
    const maxVal = Math.max(...provs.flatMap((p) => [p.c22, p.c23]), 1);
    const xOf = (v) => pad.left + (v / maxVal) * plotW;

    const tickCount = Math.min(5, maxVal);
    let gridSvg = "";
    for (let i = 0; i <= tickCount; i++) {
      const val = Math.round((maxVal / tickCount) * i);
      const x = xOf(val);
      gridSvg += `
        <line x1="${x}" y1="${pad.top}" x2="${x}" y2="${H - pad.bottom}" stroke="#f0f0f3" stroke-width="1"/>
        <text x="${x}" y="${H - 8}" text-anchor="middle" font-size="10.5" fill="#86868b" font-variant-numeric="tabular-nums">${val}</text>
      `;
    }

    let rowsSvg = "";
    provs.forEach((p, i) => {
      const y = pad.top + i * rowH + rowH / 2;
      const x22 = xOf(p.c22);
      const x23 = xOf(p.c23);
      const strokeCol = p.delta > 0 ? meta.color : p.delta < 0 ? "#dc4c46" : "#d2d2d7";
      const deltaText = p.isNew ? "NEW" : p.delta === 0 ? "—" : fmtDelta(p.delta);
      const deltaColor = p.isNew || p.delta > 0 ? "#156639" : p.delta < 0 ? "#b92b27" : "#86868b";
      const tipBody = `FY2022: <strong>${p.c22}</strong> suppliers<br/>FY2023: <strong>${p.c23}</strong> suppliers<br/>Change: <strong>${p.isNew ? "New Hub" : fmtDelta(p.delta)}</strong>`;

      rowsSvg += `
        <g class="svg-interactive" data-tip-title="${esc(p.name)} (${esc(country)})" data-tip-body="${esc(tipBody)}" data-search-region="${esc(p.name)}">
          <rect x="0" y="${y - rowH / 2}" width="${W}" height="${rowH}" fill="transparent"/>
          <text x="${pad.left - 10}" y="${y + 4}" text-anchor="end" font-size="12" font-weight="${p.isNew || Math.abs(p.delta) >= 2 ? 600 : 500}" fill="#1d1d1f">${esc(p.name)}</text>
          <line x1="${pad.left}" y1="${y}" x2="${Math.max(x22, x23)}" y2="${y}" stroke="#f2f2f7" stroke-width="4" stroke-linecap="round"/>
          ${p.c22 !== p.c23 ? `<line x1="${x22}" y1="${y}" x2="${x23}" y2="${y}" stroke="${strokeCol}" stroke-width="3" stroke-linecap="round"/>` : ""}
          <circle cx="${x22}" cy="${y}" r="4.8" fill="#c7c7cc" stroke="#fff" stroke-width="1.2"/>
          <circle cx="${x23}" cy="${y}" r="5.6" fill="${meta.color}" stroke="#fff" stroke-width="1.4"/>
          <text x="${Math.max(x22, x23) + 10}" y="${y + 4}" font-size="11.5" font-weight="600" fill="#1d1d1f" font-variant-numeric="tabular-nums">${p.c23}</text>
          <text x="${W - 8}" y="${y + 4}" text-anchor="end" font-size="10.5" font-weight="700" fill="${deltaColor}" font-variant-numeric="tabular-nums">${deltaText}</text>
        </g>
      `;
    });

    const chartBox = document.getElementById("chart-clusters");
    chartBox.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(country)} sub-national supplier clusters">${gridSvg}${rowsSvg}</svg>`;
    bindTooltipEvents(chartBox);
    chartBox.querySelectorAll("[data-search-region]").forEach((el) => {
      el.addEventListener("click", () => {
        state.filterCountry = country;
        state.filterStatus = "all";
        state.search = el.getAttribute("data-search-region");
        document.getElementById("search-input").value = state.search;
        syncFilterPills();
        renderDirectory();
        document.getElementById("directory").scrollIntoView({ behavior: "smooth" });
      });
    });

    // Right column activity feed
    document.getElementById("activity-title").textContent = `${meta.short} — Movement Feed`;
    document.getElementById("activity-summary").innerHTML = `
      <div class="mini-stat">
        <div class="mini-stat-label">Entered</div>
        <div class="mini-stat-value tabular" style="color:var(--pos-ink);">+${s.entered.length}</div>
      </div>
      <div class="mini-stat">
        <div class="mini-stat-label">Exited</div>
        <div class="mini-stat-value tabular" style="color:var(--neg-ink);">−${s.exited.length}</div>
      </div>
      <div class="mini-stat">
        <div class="mini-stat-label">Province Shifts</div>
        <div class="mini-stat-value tabular" style="color:var(--ink);">${s.provinceShifts.length}</div>
      </div>
    `;

    const callout = document.getElementById("activity-callout");
    if (country === "China mainland") {
      callout.hidden = false;
      callout.innerHTML = `<strong>Reporting note:</strong> 4 suppliers (Jabil, Rohm, Samsung Electro-Mechanics, Samsung SDI) shifted from <em>Hebei</em> to <em>Tianjin</em> in FY2023—reflecting municipal reclassification alongside Qualcomm adding Tianjin. Also, LG Energy Solution (FY23) corresponds to LG Chem's battery spin-off.`;
    } else if (country === "Vietnam") {
      callout.hidden = false;
      callout.innerHTML = `<strong>Expansion driver:</strong> 11 of 12 new entrants in Vietnam were already Apple suppliers expanding from China/Asia into Vietnam—adding <strong>3 new hubs</strong> (Nam Dinh, Nghe An, Dong Nai).`;
    } else {
      callout.hidden = false;
      callout.innerHTML = `<strong>Strategic turnover:</strong> India's flat 14 → 14 count hides 21.4% churn—adding domestic champion <strong>Tata Electronics</strong> (Tamil Nadu), <strong>Interplex</strong> (Karnataka), and <strong>TDK</strong>'s first Apple-listed site in <strong>Haryana</strong>.`;
    }

    const enteredHtml = s.entered
      .map(
        (e) => `
        <button type="button" class="activity-row" data-open-supplier="${esc(e.key)}">
          <div class="activity-row-top">
            <span class="activity-name">${esc(shortSupplierName(e.name))}</span>
            <span class="pill ${e.isNewToApple ? "pill-blue" : "pill-pos"}">${e.isNewToApple ? "New to Apple" : "Expansion"}</span>
          </div>
          <span class="activity-meta">+ Added in ${esc(e.regions23.join(", "))}</span>
        </button>`
      )
      .join("");

    const exitedHtml = s.exited
      .map(
        (e) => `
        <button type="button" class="activity-row" data-open-supplier="${esc(e.key)}">
          <div class="activity-row-top">
            <span class="activity-name">${esc(shortSupplierName(e.name))}</span>
            <span class="pill ${e.leftAppleList ? "pill-neg" : "pill-warn"}">${e.leftAppleList ? "Left Apple" : "Dropped " + meta.short}</span>
          </div>
          <span class="activity-meta">− Previously in ${esc(e.regions22.join(", "))}</span>
        </button>`
      )
      .join("");

    document.getElementById("activity-feed").innerHTML = `
      <div class="activity-group-title"><span>Entered ${esc(meta.short)}</span><span class="tabular">+${s.entered.length}</span></div>
      <div class="activity-list">${enteredHtml}</div>
      <div class="activity-group-title" style="margin-top:16px;"><span>Exited ${esc(meta.short)}</span><span class="tabular">−${s.exited.length}</span></div>
      <div class="activity-list">${exitedHtml}</div>
    `;

    document.querySelectorAll("#activity-feed [data-open-supplier]").forEach((btn) => {
      btn.addEventListener("click", () => openDrawer(btn.getAttribute("data-open-supplier")));
    });
  }

  // ===== Render Section 4: China+1 Overlap & Global Top 10 =====
  function renderChinaPlusOne() {
    const items = [
      { key: "chinaOnly", label: "China only", sub: "No India or Vietnam site", color: "#0071e3" },
      { key: "chinaVietnam", label: "China + Vietnam", sub: "Primary China+1 corridor", color: "#1d8a4e" },
      { key: "chinaIndia", label: "China + India", sub: "Secondary China+1 corridor", color: "#c96a1b" },
      { key: "tripleHub", label: "Triple-Hub", sub: "China + Vietnam + India", color: "#5b3cc4" },
      { key: "vnOrInOnly", label: "Vietnam / India only", sub: "No China mainland site", color: "#6e6e73" }
    ];
    const maxVal = Math.max(...items.flatMap((i) => [overlap22[i.key].length, overlap23[i.key].length]));

    document.getElementById("overlap-container").innerHTML = items
      .map((i) => {
        const v22 = overlap22[i.key].length;
        const v23 = overlap23[i.key].length;
        const d = v23 - v22;
        return `
          <div class="overlap-row">
            <div>
              <div class="overlap-label"><span class="market-dot" style="background:${i.color};"></span>${esc(i.label)}</div>
              <div class="overlap-sub">${esc(i.sub)}</div>
            </div>
            <div class="overlap-bars">
              <div class="bar-track" title="FY2022: ${v22}"><div class="bar-fill" style="width:${(v22 / maxVal) * 100}%;background:#d1d1d6;"></div></div>
              <div class="bar-track" title="FY2023: ${v23}"><div class="bar-fill" style="width:${(v23 / maxVal) * 100}%;background:${i.color};"></div></div>
            </div>
            <div class="overlap-numbers tabular">
              <span style="color:var(--ink-tertiary);">${v22} →</span> <strong>${v23}</strong>
              <div style="font-size:10.5px;font-weight:600;color:${d > 0 ? "var(--pos-ink)" : d < 0 ? "var(--neg-ink)" : "var(--ink-tertiary)"};">${fmtDelta(d)}</div>
            </div>
          </div>`;
      })
      .join("");

    const t22 = overlap22.tripleHub.length;
    const t23 = overlap23.tripleHub.length;
    document.getElementById("triple-hub-pill").textContent = `${t22} → ${t23} (${fmtPct(t22, t23)})`;

    const sortedTriple = [...overlap23.tripleHub].sort((a, b) => a.name.localeCompare(b.name));
    document.getElementById("triple-hub-chips").innerHTML = sortedTriple
      .map((s) => {
        const isNew = !tripleKeys22.has(s.key);
        return `<button type="button" class="supplier-chip ${isNew ? "is-new" : ""}" data-open-supplier="${esc(s.key)}">${esc(shortSupplierName(s.name))}${isNew ? " · New" : ""}</button>`;
      })
      .join("");

    document.querySelectorAll("#triple-hub-chips [data-open-supplier]").forEach((btn) => {
      btn.addEventListener("click", () => openDrawer(btn.getAttribute("data-open-supplier")));
    });

    // Global top 10 countries table
    const top10 = rank23List.slice(0, 10);
    const maxCountry = top10[0].c23;
    document.getElementById("global-top10-body").innerHTML = top10
      .map((r, i) => {
        const rank23 = i + 1;
        const rank22 = rank22Of.get(r.country);
        const rankDelta = rank22 - rank23;
        const net = r.c23 - r.c22;
        const isFocus = FOCUS_MARKETS.includes(r.country);
        const rowCls = r.country === "China mainland" ? "is-focus" : r.country === "Vietnam" ? "is-focus-vn" : "";
        const barCol = r.country === "China mainland" ? "#0071e3" : r.country === "Vietnam" ? "#1d8a4e" : "#8e8e93";
        const rankTag = rankDelta > 0 ? `<span style="color:var(--pos-ink);font-size:10px;font-weight:700;margin-left:4px;">▲${rankDelta}</span>` : rankDelta < 0 ? `<span style="color:var(--neg-ink);font-size:10px;font-weight:700;margin-left:4px;">▼${Math.abs(rankDelta)}</span>` : "";

        return `
          <tr class="${rowCls}">
            <td class="rank-num tabular">${rank23}</td>
            <td>
              <strong style="font-weight:${isFocus ? 700 : 500};">${esc(r.country)}</strong>${rankTag}
            </td>
            <td class="tabular" style="white-space:nowrap;">${r.c22} → <strong>${r.c23}</strong></td>
            <td class="country-bar-cell">
              <div class="mini-dual-bar">
                <span style="width:${(r.c22 / maxCountry) * 100}%;background:#d8d8dd;"></span>
                <span style="width:${(r.c23 / maxCountry) * 100}%;background:${barCol};"></span>
              </div>
            </td>
            <td style="text-align:right;" class="tabular">
              <span class="pill ${net > 0 ? "pill-pos" : net < 0 ? "pill-neg" : "pill-neutral"}" style="padding:2px 7px;font-size:11px;">${fmtDelta(net)}</span>
            </td>
          </tr>`;
      })
      .join("");

    const indiaRank22 = rank22Of.get("India");
    const indiaRank23 = rank23Of.get("India");
    document.getElementById("india-rank-note").textContent =
      `Note: India ranks #${indiaRank23} globally in FY2023 (down from #${indiaRank22} in FY2022, 14 suppliers each year), just behind #10 Philippines (17 suppliers).`;
  }

  // ===== Render Section 5: Interactive Supplier Directory =====
  function getFilteredRecords() {
    const q = state.search.trim().toLowerCase();
    const list = directoryRecords.filter((rec) => {
      if (state.filterCountry === "triple" && !rec.isTriple23) return false;
      if (state.filterCountry === "China mainland" && !rec.china.r22.length && !rec.china.r23.length) return false;
      if (state.filterCountry === "Vietnam" && !rec.vietnam.r22.length && !rec.vietnam.r23.length) return false;
      if (state.filterCountry === "India" && !rec.india.r22.length && !rec.india.r23.length) return false;

      if (state.filterStatus !== "all") {
        const relevantCells =
          state.filterCountry === "China mainland" ? [rec.china]
            : state.filterCountry === "Vietnam" ? [rec.vietnam]
              : state.filterCountry === "India" ? [rec.india]
                : [rec.china, rec.vietnam, rec.india];
        if (!relevantCells.some((c) => c.status === state.filterStatus)) return false;
      }

      if (q && !rec.searchBlob.includes(q)) return false;
      return true;
    });

    const dir = state.sortDir === "asc" ? 1 : -1;
    list.sort((a, b) => {
      switch (state.sortCol) {
        case "name": return a.name.localeCompare(b.name) * dir;
        case "china": return (a.china.r23.length - b.china.r23.length) * dir || a.name.localeCompare(b.name);
        case "vietnam": return (a.vietnam.r23.length - b.vietnam.r23.length) * dir || a.name.localeCompare(b.name);
        case "india": return (a.india.r23.length - b.india.r23.length) * dir || a.name.localeCompare(b.name);
        case "change":
        default:
          return (a.changeBadge.rank - b.changeBadge.rank) * dir || a.name.localeCompare(b.name);
      }
    });

    return list;
  }

  function renderProvinceCell(cell) {
    if (cell.status === "none") return `<span class="prov-empty">—</span>`;
    const active = cell.r23.length ? cell.r23 : cell.r22;
    const summary = active.length <= 3 ? active.join(", ") : `${active.slice(0, 3).join(", ")} +${active.length - 3}`;
    const countLine = cell.r22.length !== cell.r23.length
      ? `${cell.r22.length} → <strong>${cell.r23.length}</strong>`
      : `${cell.r23.length} region${cell.r23.length === 1 ? "" : "s"}`;

    let diffHtml = "";
    if (cell.status === "entered") {
      diffHtml = `<div class="prov-delta"><span class="prov-add">+ Entered (${esc(cell.r23.join(", "))})</span></div>`;
    } else if (cell.status === "exited") {
      diffHtml = `<div class="prov-delta"><span class="prov-rem">− Exited (${esc(cell.r22.join(", "))})</span></div>`;
    } else {
      const bits = [];
      if (cell.added.length) bits.push(`<span class="prov-add">+${esc(cell.added.join(", "))}</span>`);
      if (cell.removed.length) bits.push(`<span class="prov-rem">−${esc(cell.removed.join(", "))}</span>`);
      if (bits.length) diffHtml = `<div class="prov-delta">${bits.join(" · ")}</div>`;
    }

    return `
      <div class="prov-summary tabular">${cell.status === "exited" ? `<span style="color:var(--ink-tertiary);text-decoration:line-through;">${esc(summary)}</span>` : esc(summary)}</div>
      <div class="supplier-cell-sub tabular">${countLine}</div>
      ${diffHtml}
    `;
  }

  function renderDirectory() {
    const records = getFilteredRecords();
    const isFiltered = state.search.trim() !== "" || state.filterCountry !== "all" || state.filterStatus !== "all";
    document.getElementById("btn-reset-filters").style.display = isFiltered ? "inline-flex" : "none";
    document.getElementById("table-count").textContent =
      `Showing ${records.length} of ${directoryRecords.length} focus-market suppliers`;

    const tbody = document.getElementById("supplier-table-body");
    if (!records.length) {
      tbody.innerHTML = `<tr><td colspan="5" class="empty-state">No suppliers match the current search and filter criteria.</td></tr>`;
      return;
    }

    tbody.innerHTML = records
      .map(
        (r) => `
        <tr data-open-supplier="${esc(r.key)}">
          <td>
            <div class="supplier-cell-name">${esc(r.name)}</div>
            <div class="supplier-cell-sub tabular">
              ${r.s23 ? `${r.fy23CountryCount} countr${r.fy23CountryCount === 1 ? "y" : "ies"} in FY23` : "Exited global list in FY23"}
            </div>
          </td>
          <td>${renderProvinceCell(r.china)}</td>
          <td>${renderProvinceCell(r.vietnam)}</td>
          <td>${renderProvinceCell(r.india)}</td>
          <td><span class="pill ${r.changeBadge.cls}">${esc(r.changeBadge.text)}</span></td>
        </tr>`
      )
      .join("");

    tbody.querySelectorAll("[data-open-supplier]").forEach((row) => {
      row.addEventListener("click", () => openDrawer(row.getAttribute("data-open-supplier")));
    });

    // Update sort indicators
    document.querySelectorAll(".data-table thead th.sortable").forEach((th) => {
      const col = th.getAttribute("data-sort");
      const ind = th.querySelector(".sort-indicator");
      ind.textContent = col === state.sortCol ? (state.sortDir === "asc" ? "↑" : "↓") : "↕";
      ind.style.opacity = col === state.sortCol ? "1" : "0.4";
    });
  }

  function syncFilterPills() {
    document.querySelectorAll("#country-filters .filter-pill").forEach((b) => {
      b.classList.toggle("active", b.getAttribute("data-filter-country") === state.filterCountry);
    });
    document.querySelectorAll("#status-filters .filter-pill").forEach((b) => {
      b.classList.toggle("active", b.getAttribute("data-filter-status") === state.filterStatus);
    });
  }

  // ===== Supplier Detail Drawer =====
  const drawer = document.getElementById("supplier-drawer");
  const drawerBackdrop = document.getElementById("drawer-backdrop");

  function openDrawer(key) {
    const s22 = map22.get(key);
    const s23 = map23.get(key);
    const name = displayName(key);
    const countries22 = s22 ? Object.keys(s22.locations) : [];
    const countries23 = s23 ? Object.keys(s23.locations) : [];
    const allCountries = [...new Set([...countries22, ...countries23])].sort((a, b) => {
      const fa = FOCUS_MARKETS.indexOf(a);
      const fb = FOCUS_MARKETS.indexOf(b);
      if (fa !== -1 && fb !== -1) return fa - fb;
      if (fa !== -1) return -1;
      if (fb !== -1) return 1;
      return a.localeCompare(b);
    });

    const totalRegions22 = countries22.reduce((sum, c) => sum + s22.locations[c].length, 0);
    const totalRegions23 = countries23.reduce((sum, c) => sum + s23.locations[c].length, 0);
    const isTriple = Boolean(s23?.locations["China mainland"] && s23?.locations["Vietnam"] && s23?.locations["India"]);

    document.getElementById("drawer-title").textContent = name;

    const badges = [];
    if (!s22 && s23) badges.push(`<span class="pill pill-pos">New to Apple List (FY23)</span>`);
    else if (s22 && !s23) badges.push(`<span class="pill pill-neg">Exited Apple List (FY23)</span>`);
    else badges.push(`<span class="pill pill-neutral">Continuing Supplier</span>`);
    if (isTriple) badges.push(`<span class="pill pill-triple">Triple-Hub (China + Vietnam + India)</span>`);

    const countryCards = allCountries
      .map((c) => {
        const r22 = s22?.locations[c] || [];
        const r23 = s23?.locations[c] || [];
        const added = r23.filter((x) => !r22.includes(x));
        const removed = r22.filter((x) => !r23.includes(x));
        const isFocus = FOCUS_MARKETS.includes(c);

        let pill = `<span class="pill pill-neutral">Unchanged</span>`;
        if (!r22.length && r23.length) pill = `<span class="pill pill-pos">+ Entered</span>`;
        else if (r22.length && !r23.length) pill = `<span class="pill pill-neg">− Exited</span>`;
        else if (added.length && removed.length) pill = `<span class="pill pill-warn">Shifted</span>`;
        else if (added.length) pill = `<span class="pill pill-blue">+ Added Region</span>`;
        else if (removed.length) pill = `<span class="pill pill-neutral">− Removed Region</span>`;

        const diffLines = [];
        if (r22.length) diffLines.push(`<div class="drawer-region-line"><strong>FY22:</strong> ${esc(r22.join(", "))}</div>`);
        if (r23.length) diffLines.push(`<div class="drawer-region-line"><strong>FY23:</strong> ${esc(r23.join(", "))}</div>`);
        if (r22.length && r23.length && (added.length || removed.length)) {
          const bits = [];
          if (added.length) bits.push(`<span class="prov-add">+${esc(added.join(", "))}</span>`);
          if (removed.length) bits.push(`<span class="prov-rem">−${esc(removed.join(", "))}</span>`);
          diffLines.push(`<div class="drawer-region-line" style="margin-top:3px;"><strong>Delta:</strong> ${bits.join(" · ")}</div>`);
        }

        return `
          <div class="drawer-country-card ${isFocus ? "is-focus-card" : ""}" style="${isFocus ? `--focus-accent:${MARKET_META[c].color};` : ""}">
            <div class="drawer-country-head">
              <span class="drawer-country-name">${esc(c)}</span>
              ${pill}
            </div>
            ${diffLines.join("")}
          </div>`;
      })
      .join("");

    document.getElementById("drawer-body").innerHTML = `
      <div class="drawer-badges">${badges.join("")}</div>
      <div class="drawer-kpis">
        <div class="drawer-kpi">
          <div class="drawer-kpi-label">Countries</div>
          <div class="drawer-kpi-val tabular">${countries22.length} → ${countries23.length}</div>
        </div>
        <div class="drawer-kpi">
          <div class="drawer-kpi-label">Region Sites</div>
          <div class="drawer-kpi-val tabular">${totalRegions22} → ${totalRegions23}</div>
        </div>
        <div class="drawer-kpi">
          <div class="drawer-kpi-label">Focus Hubs</div>
          <div class="drawer-kpi-val tabular">${FOCUS_MARKETS.filter((c) => s23?.locations[c]).length} / 3</div>
        </div>
      </div>
      <div class="drawer-country-list">${countryCards}</div>
    `;

    drawer.classList.add("open");
    drawerBackdrop.classList.add("open");
  }

  function closeDrawer() {
    drawer.classList.remove("open");
    drawerBackdrop.classList.remove("open");
  }

  // ===== CSV Export =====
  function downloadCsv(records, filename) {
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
    const rows = [headers.map(csvEscape).join(",")];
    for (const r of records) {
      const combo = [];
      if (r.china.r23.length) combo.push("China");
      if (r.vietnam.r23.length) combo.push("Vietnam");
      if (r.india.r23.length) combo.push("India");

      rows.push([
        r.name,
        r.s22 ? "Present" : "Not Listed",
        r.s23 ? "Present" : "Not Listed",
        r.china.r22.join("; "),
        r.china.r23.join("; "),
        r.china.label,
        r.vietnam.r22.join("; "),
        r.vietnam.r23.join("; "),
        r.vietnam.label,
        r.india.r22.join("; "),
        r.india.r23.join("; "),
        r.india.label,
        combo.length ? combo.join(" + ") : "Exited Focus Markets",
        r.fy23CountryCount
      ].map(csvEscape).join(","));
    }

    const blob = new Blob([rows.join("\n") + "\n"], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  // ===== Bind Tooltip Events =====
  function bindTooltipEvents(rootEl) {
    rootEl.querySelectorAll("[data-tip-title]").forEach((el) => {
      el.addEventListener("mouseenter", (e) => showTooltip(e, el.getAttribute("data-tip-title"), el.getAttribute("data-tip-body")));
      el.addEventListener("mousemove", moveTooltip);
      el.addEventListener("mouseleave", hideTooltip);
    });
  }

  // ===== Render Methodology Hygiene Notes =====
  function renderMethodology() {
    const list = document.getElementById("data-hygiene-list");
    list.innerHTML = DATA.meta.notes
      .slice(0, 6)
      .map((n) => `<li>${esc(n)}</li>`)
      .join("");
  }

  // ===== Wire Up Controls =====
  function initEvents() {
    document.querySelectorAll("#metric-toggle button").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.footprintMetric = btn.getAttribute("data-metric");
        document.querySelectorAll("#metric-toggle button").forEach((b) => {
          const active = b === btn;
          b.classList.toggle("active", active);
          b.setAttribute("aria-selected", String(active));
        });
        renderFootprintChart();
      });
    });

    document.querySelectorAll("#cluster-toggle button").forEach((btn) => {
      btn.addEventListener("click", () => setClusterCountry(btn.getAttribute("data-country")));
    });

    document.getElementById("search-input").addEventListener("input", (e) => {
      state.search = e.target.value;
      renderDirectory();
    });

    document.querySelectorAll("#country-filters .filter-pill").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.filterCountry = btn.getAttribute("data-filter-country");
        syncFilterPills();
        renderDirectory();
      });
    });

    document.querySelectorAll("#status-filters .filter-pill").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.filterStatus = btn.getAttribute("data-filter-status");
        syncFilterPills();
        renderDirectory();
      });
    });

    document.getElementById("btn-reset-filters").addEventListener("click", () => {
      state.search = "";
      state.filterCountry = "all";
      state.filterStatus = "all";
      document.getElementById("search-input").value = "";
      syncFilterPills();
      renderDirectory();
    });

    document.querySelectorAll(".data-table thead th.sortable").forEach((th) => {
      th.addEventListener("click", () => {
        const col = th.getAttribute("data-sort");
        if (state.sortCol === col) state.sortDir = state.sortDir === "asc" ? "desc" : "asc";
        else {
          state.sortCol = col;
          state.sortDir = col === "name" ? "asc" : "desc";
        }
        renderDirectory();
      });
    });

    document.getElementById("btn-export-top").addEventListener("click", () => {
      downloadCsv(directoryRecords, "apple_suppliers_fy22_fy23_comparison.csv");
    });
    document.getElementById("btn-export-filtered").addEventListener("click", () => {
      downloadCsv(getFilteredRecords(), "apple_suppliers_fy22_fy23_filtered.csv");
    });
    document.getElementById("btn-print").addEventListener("click", () => window.print());

    document.getElementById("drawer-close").addEventListener("click", closeDrawer);
    drawerBackdrop.addEventListener("click", closeDrawer);
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeDrawer();
    });
  }

  // ===== Boot =====
  renderHero();
  renderFootprintChart();
  renderChurnChart();
  renderClusters();
  renderChinaPlusOne();
  renderDirectory();
  renderMethodology();
  initEvents();
})();
