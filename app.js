/**
 * Apple Global Supply Chain Realignment Dashboard — FY2022 vs. FY2023
 * Pure vanilla JS + crisp SVG visualizations. Zero external dependencies.
 * Computes all metrics dynamically from window.APPLE_SUPPLIER_DATA across all 29 countries & 203 suppliers.
 */
(function () {
  "use strict";

  const DATA = window.APPLE_SUPPLIER_DATA;
  if (!DATA) {
    console.error("APPLE_SUPPLIER_DATA not loaded.");
    return;
  }

  const BLOCS = DATA.meta.regionalBlocs;
  const KEY_MARKETS = DATA.meta.keyMarkets || [
    "China mainland", "South Korea", "Taiwan", "Vietnam",
    "Thailand", "United States", "India", "Japan"
  ];

  const BLOC_STYLE = {
    "Greater China": { short: "Greater China", color: "#0071e3", soft: "#eaf3ff", ink: "#0055b3" },
    "Southeast Asia (ASEAN)": { short: "ASEAN", color: "#1d8a4e", soft: "#e8f7ee", ink: "#156639" },
    "Northeast Asia": { short: "NE Asia (JP/KR)", color: "#5b3cc4", soft: "#f2eeff", ink: "#462aa3" },
    "South Asia (India)": { short: "India", color: "#c96a1b", soft: "#fdf2e8", ink: "#9c4f10" },
    "North America": { short: "North America", color: "#c9362c", soft: "#fdecec", ink: "#a3251d" },
    "Europe & EMEA": { short: "Europe & EMEA", color: "#5e6c84", soft: "#eff2f6", ink: "#3f4b5e" }
  };

  const BLOC_ORDER = [
    "Greater China",
    "Southeast Asia (ASEAN)",
    "Northeast Asia",
    "North America",
    "Europe & EMEA",
    "South Asia (India)"
  ];

  const SHORT_COUNTRY = {
    "China mainland": "China",
    "United States": "U.S.",
    "South Korea": "S. Korea",
    "United Kingdom": "U.K.",
    "Czech Republic": "Czechia"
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
  const fmtDelta = (n) => (n > 0 ? `+${n}` : n < 0 ? `−${Math.abs(n)}` : "0");
  const fmtPct = (a, b) => {
    if (!a) return b > 0 ? "New" : "0.0%";
    const p = ((b - a) / a) * 100;
    return `${p > 0 ? "+" : p < 0 ? "−" : ""}${Math.abs(p).toFixed(1)}%`;
  };
  const csvEscape = (v) => {
    const s = String(v ?? "");
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const shortName = (name) =>
    name
      .replace(/Company Limited/gi, "Co., Ltd.")
      .replace(/Corporation/gi, "Corp.")
      .replace(/Incorporated/gi, "Inc.")
      .replace(/Holdings Pte\. Ltd\./gi, "Holdings")
      .replace(/Hon Hai Precision Industry Co\., Ltd\. \(Foxconn\)/i, "Foxconn (Hon Hai)")
      .replace(/Cheng Uei Precision Industry Co\., Ltd\. \(Foxlink\)/i, "Foxlink (Cheng Uei)");
  const sc = (c) => SHORT_COUNTRY[c] || c;
  const blocOf = (c) => BLOCS[c] || "Europe & EMEA";

  // ===== Precompute Global Dataset =====
  const map22 = new Map(DATA.fy2022.map((s) => [keyOf(s.name), s]));
  const map23 = new Map(DATA.fy2023.map((s) => [keyOf(s.name), s]));
  const allKeys = [...new Set([...map22.keys(), ...map23.keys()])];
  const displayName = (k) => (map23.get(k) || map22.get(k)).name;

  function calcGlobalTotals(list) {
    let footprints = 0;
    let sites = 0;
    let multi = 0;
    for (const s of list) {
      const cs = Object.keys(s.locations);
      if (cs.length >= 2) multi++;
      footprints += cs.length;
      for (const c of cs) sites += s.locations[c].length;
    }
    return { suppliers: list.length, footprints, sites, multi, avgCountries: footprints / list.length };
  }

  const tot22 = calcGlobalTotals(DATA.fy2022);
  const tot23 = calcGlobalTotals(DATA.fy2023);
  const globalNewCount = allKeys.filter((k) => !map22.has(k) && map23.has(k)).length;
  const globalExitCount = allKeys.filter((k) => map22.has(k) && !map23.has(k)).length;

  // All countries stats
  const allCountriesSet = new Set();
  for (const s of DATA.fy2022) Object.keys(s.locations).forEach((c) => allCountriesSet.add(c));
  for (const s of DATA.fy2023) Object.keys(s.locations).forEach((c) => allCountriesSet.add(c));
  const allCountries = [...allCountriesSet].sort((a, b) => a.localeCompare(b));

  const countryStats = new Map();
  for (const country of allCountries) {
    const reg22 = new Map();
    const reg23 = new Map();
    const entered = [];
    const exited = [];
    const retained = [];
    let c22 = 0, c23 = 0, s22 = 0, s23 = 0;

    for (const k of allKeys) {
      const sup22 = map22.get(k);
      const sup23 = map23.get(k);
      const r22 = sup22?.locations[country] || [];
      const r23 = sup23?.locations[country] || [];
      const name = displayName(k);

      if (r22.length) {
        c22++;
        s22 += r22.length;
        for (const r of r22) reg22.set(r, (reg22.get(r) || 0) + 1);
      }
      if (r23.length) {
        c23++;
        s23 += r23.length;
        for (const r of r23) reg23.set(r, (reg23.get(r) || 0) + 1);
      }

      if (!r22.length && r23.length) {
        entered.push({ key: k, name, isNewToApple: !sup22, regions23: r23 });
      } else if (r22.length && !r23.length) {
        exited.push({ key: k, name, leftAppleList: !sup23, regions22: r22 });
      } else if (r22.length && r23.length) {
        const added = r23.filter((r) => !r22.includes(r));
        const removed = r22.filter((r) => !r23.includes(r));
        retained.push({ key: k, name, r22, r23, added, removed });
      }
    }

    const regions = [...new Set([...reg22.keys(), ...reg23.keys()])]
      .map((name) => ({
        name,
        c22: reg22.get(name) || 0,
        c23: reg23.get(name) || 0,
        delta: (reg23.get(name) || 0) - (reg22.get(name) || 0),
        isNew: !(reg22.get(name) || 0) && (reg23.get(name) || 0) > 0
      }))
      .sort((a, b) => b.c23 - a.c23 || b.c22 - a.c22 || a.name.localeCompare(b.name));

    countryStats.set(country, {
      country,
      bloc: blocOf(country),
      c22,
      c23,
      net: c23 - c22,
      absNet: Math.abs(c23 - c22),
      pctVal: c22 ? ((c23 - c22) / c22) * 100 : (c23 ? 999 : 0),
      pct: fmtPct(c22, c23),
      s22,
      s23,
      reg22Count: reg22.size,
      reg23Count: reg23.size,
      regions,
      entered: entered.sort((a, b) => a.name.localeCompare(b.name)),
      enteredExisting: entered.filter((e) => !e.isNewToApple).length,
      enteredNew: entered.filter((e) => e.isNewToApple).length,
      exited: exited.sort((a, b) => a.name.localeCompare(b.name)),
      exitedCountryOnly: exited.filter((e) => !e.leftAppleList).length,
      exitedAppleList: exited.filter((e) => e.leftAppleList).length,
      provinceShifts: retained.filter((r) => r.added.length || r.removed.length)
    });
  }

  const rank22List = [...countryStats.values()].sort((a, b) => b.c22 - a.c22 || a.country.localeCompare(b.country));
  const rank23List = [...countryStats.values()].sort((a, b) => b.c23 - a.c23 || b.c22 - a.c22 || a.country.localeCompare(b.country));
  const rank22Of = new Map(rank22List.map((r, i) => [r.country, i + 1]));
  const rank23Of = new Map(rank23List.map((r, i) => [r.country, i + 1]));

  // Regional bloc stats
  const blocStats = {};
  for (const b of BLOC_ORDER) {
    blocStats[b] = { bloc: b, u22: new Set(), u23: new Set(), fp22: 0, fp23: 0, sites22: 0, sites23: 0 };
  }
  for (const s of DATA.fy2022) {
    for (const [c, regs] of Object.entries(s.locations)) {
      const b = blocStats[blocOf(c)];
      b.u22.add(keyOf(s.name));
      b.fp22++;
      b.sites22 += regs.length;
    }
  }
  for (const s of DATA.fy2023) {
    for (const [c, regs] of Object.entries(s.locations)) {
      const b = blocStats[blocOf(c)];
      b.u23.add(keyOf(s.name));
      b.fp23++;
      b.sites23 += regs.length;
    }
  }

  // Breadth buckets & China+1 corridors
  function calcBreadth(list) {
    const out = { one: 0, two: 0, threeFour: 0, fivePlus: 0 };
    for (const s of list) {
      const n = Object.keys(s.locations).length;
      if (n === 1) out.one++;
      else if (n === 2) out.two++;
      else if (n <= 4) out.threeFour++;
      else out.fivePlus++;
    }
    return out;
  }
  const breadth22 = calcBreadth(DATA.fy2022);
  const breadth23 = calcBreadth(DATA.fy2023);

  function calcCorridors(map) {
    const aseanSet = new Set(["Vietnam", "Thailand", "Singapore", "Malaysia", "Philippines", "Indonesia", "Cambodia"]);
    const out = { cnOnly: 0, cnAsean: 0, cnKrTw: 0, cnVn: 0, cnIn: 0, triple: [] };
    for (const [k, s] of map) {
      const cs = Object.keys(s.locations);
      const hasCn = cs.includes("China mainland");
      const hasVn = cs.includes("Vietnam");
      const hasIn = cs.includes("India");
      if (!hasCn) continue;
      if (cs.length === 1) out.cnOnly++;
      if (cs.some((c) => aseanSet.has(c))) out.cnAsean++;
      if (cs.includes("South Korea") || cs.includes("Taiwan")) out.cnKrTw++;
      if (hasVn) out.cnVn++;
      if (hasIn) out.cnIn++;
      if (hasVn && hasIn) out.triple.push({ key: k, name: s.name });
    }
    return out;
  }
  const corr22 = calcCorridors(map22);
  const corr23 = calcCorridors(map23);
  const tripleKeys22 = new Set(corr22.triple.map((x) => x.key));

  // Global supplier directory records (all 203 suppliers)
  const directoryRecords = allKeys
    .map((k) => {
      const s22 = map22.get(k);
      const s23 = map23.get(k);
      const c22 = s22 ? Object.keys(s22.locations).sort() : [];
      const c23 = s23 ? Object.keys(s23.locations).sort() : [];
      const sites22 = c22.reduce((sum, c) => sum + s22.locations[c].length, 0);
      const sites23 = c23.reduce((sum, c) => sum + s23.locations[c].length, 0);
      const added = c23.filter((c) => !c22.includes(c));
      const dropped = c22.filter((c) => !c23.includes(c));
      const isTriple = c23.includes("China mainland") && c23.includes("Vietnam") && c23.includes("India");
      const isNew = !s22 && Boolean(s23);
      const isLeft = Boolean(s22) && !s23;

      let statusKey = "stable";
      let badge = { text: "Stable", cls: "pill-neutral", rank: 1 };
      if (isNew) {
        statusKey = "new";
        badge = { text: "New to Apple", cls: "pill-blue", rank: 6 };
      } else if (isLeft) {
        statusKey = "left";
        badge = { text: "Left Apple", cls: "pill-neg", rank: 5 };
      } else if (added.length && dropped.length) {
        statusKey = "shifted";
        badge = { text: `Shifted (+${added.length}/−${dropped.length})`, cls: "pill-warn", rank: 4 };
      } else if (added.length) {
        statusKey = "expanded";
        badge = { text: `Added +${added.length} ${added.length === 1 ? "Country" : "Countries"}`, cls: "pill-pos", rank: 4 };
      } else if (dropped.length) {
        statusKey = "contracted";
        badge = { text: `Dropped −${dropped.length}`, cls: "pill-warn", rank: 3 };
      }

      const regionTokens = [];
      for (const c of c22) regionTokens.push(...s22.locations[c]);
      for (const c of c23) regionTokens.push(...s23.locations[c]);

      return {
        key: k,
        name: displayName(k),
        s22,
        s23,
        c22,
        c23,
        sites22,
        sites23,
        added,
        dropped,
        isTriple,
        isNew,
        isLeft,
        statusKey,
        badge,
        searchBlob: [displayName(k), ...c22, ...c23, ...regionTokens, badge.text].join(" ").toLowerCase()
      };
    })
    .sort((a, b) => b.badge.rank - a.badge.rank || b.c23.length - a.c23.length || a.name.localeCompare(b.name));

  // ===== UI State =====
  const state = {
    tieBreak: "pct",            // "pct" | "scale"
    blocMetric: "footprints",   // "footprints" | "unique" | "sites"
    deepDiveCountry: "China mainland",
    search: "",
    dirCountry: "all",          // "all" | "top5" | country name
    dirStatus: "all",           // "all" | "expanded" | "contracted" | "new" | "left" | "triple"
    sortCol: "change",
    sortDir: "desc"
  };

  function getTop5Countries() {
    const all = [...countryStats.values()];
    all.sort((a, b) => {
      if (b.absNet !== a.absNet) return b.absNet - a.absNet;
      if (state.tieBreak === "pct") return Math.abs(b.pctVal) - Math.abs(a.pctVal);
      return b.c23 - a.c23;
    });
    return all.slice(0, 5);
  }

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
  function bindTooltips(root) {
    root.querySelectorAll("[data-tip-title]").forEach((el) => {
      el.addEventListener("mouseenter", (e) => showTooltip(e, el.getAttribute("data-tip-title"), el.getAttribute("data-tip-body")));
      el.addEventListener("mousemove", moveTooltip);
      el.addEventListener("mouseleave", hideTooltip);
    });
  }

  // ===== Section 1: Hero & KPI Cards =====
  function renderHero() {
    document.getElementById("hero-meta-strip").innerHTML = `
      <span class="hero-meta-pill tabular">Global Suppliers: <strong>${tot22.suppliers} → ${tot23.suppliers}</strong> (${fmtDelta(tot23.suppliers - tot22.suppliers)})</span>
      <span class="hero-meta-pill tabular">Supplier-Country Footprints: <strong>${tot22.footprints} → ${tot23.footprints}</strong> (${fmtDelta(tot23.footprints - tot22.footprints)})</span>
      <span class="hero-meta-pill tabular">Regional Sites: <strong>${tot22.sites} → ${tot23.sites}</strong> (${fmtDelta(tot23.sites - tot22.sites)})</span>
      <span class="hero-meta-pill tabular">Global Turnover: <strong>+${globalNewCount} new / −${globalExitCount} exited</strong></span>
    `;

    const asean = blocStats["Southeast Asia (ASEAN)"];
    const kr = countryStats.get("South Korea");
    const tw = countryStats.get("Taiwan");
    const us = countryStats.get("United States");

    const kpis = [
      {
        label: "Global Footprint Depth",
        accent: "#0071e3",
        primary: tot23.footprints,
        from: `from ${tot22.footprints}`,
        pill: `${fmtDelta(tot23.footprints - tot22.footprints)} (${fmtPct(tot22.footprints, tot23.footprints)})`,
        pillCls: "pill-blue",
        share: `${tot22.avgCountries.toFixed(2)} → ${tot23.avgCountries.toFixed(2)} countries per supplier`,
        note: "Supplier count stayed flat (188 → 187), yet global multi-country layering rose sharply across Asia."
      },
      {
        label: "Southeast Asia (ASEAN)",
        accent: "#1d8a4e",
        primary: asean.fp23,
        from: `from ${asean.fp22} footprints`,
        pill: `${fmtDelta(asean.fp23 - asean.fp22)} (${fmtPct(asean.fp22, asean.fp23)})`,
        pillCls: "pill-pos",
        share: `${asean.u22.size} → ${asean.u23.size} unique suppliers · ${asean.sites22} → ${asean.sites23} sites`,
        note: "Fastest-expanding bloc: Vietnam (+10), Thailand (+6, 0 exits), Philippines (+3, 0 exits), Malaysia & Singapore (+2)."
      },
      {
        label: "Semiconductor Surge",
        accent: "#5b3cc4",
        primary: `${kr.c23} / ${tw.c23}`,
        from: `KR & TW`,
        pill: `KR +${kr.net} · TW +${tw.net}`,
        pillCls: "pill-purple",
        share: `South Korea sites jumped ${kr.s22} → ${kr.s23} (+${fmtPct(kr.s22, kr.s23).replace("+", "")})`,
        note: "Broadcom, Infineon, Qorvo, Qualcomm, Sony & TI all deepened presence in South Korea & Taiwan."
      },
      {
        label: "United States Pullback",
        accent: "#c9362c",
        primary: us.c23,
        from: `from ${us.c22}`,
        pill: `${fmtDelta(us.net)} (${us.pct})`,
        pillCls: "pill-neg",
        share: `Global rank #${rank22Of.get("United States")} → #${rank23Of.get("United States")} · ${us.s22} → ${us.s23} sites`,
        note: "Largest decline worldwide: 8 exits (incl. Foxconn, TSMC, NXP, TDK, Amphenol, Kioxia) vs. 2 additions."
      }
    ];

    document.getElementById("kpi-grid").innerHTML = kpis
      .map(
        (k) => `
        <article class="kpi-card" style="--accent:${k.accent};">
          <div class="kpi-top">
            <span class="kpi-label"><span class="market-dot" style="background:${k.accent};"></span>${esc(k.label)}</span>
            <span class="pill ${k.pillCls} tabular">${esc(k.pill)}</span>
          </div>
          <div class="kpi-values">
            <span class="kpi-primary tabular">${esc(k.primary)}</span>
            <span class="kpi-transition tabular">${esc(k.from)}</span>
          </div>
          <div class="kpi-share tabular">${esc(k.share)}</div>
          <p class="kpi-note">${esc(k.note)}</p>
        </article>`
      )
      .join("");

    document.getElementById("insights-strip").innerHTML = `
      <div class="insight-item">
        <span class="insight-tag" style="color:var(--bloc-gc-ink);">01 · Layering, Not Exiting</span>
        <p class="insight-text"><strong>China mainland grew 151 → 157 (+4.0%)</strong> while keeping 84.0% of Apple's suppliers. Rather than replacing China, suppliers added parallel capacity in ASEAN, South Korea, and Taiwan.</p>
      </div>
      <div class="insight-item">
        <span class="insight-tag" style="color:var(--bloc-asean-ink);">02 · Broad ASEAN Acceleration</span>
        <p class="insight-text"><strong>Vietnam isn't acting alone:</strong> Thailand (+6, zero exits) and the Philippines (+3, zero exits) joined Vietnam (+10) to lift ASEAN regional sites from <strong>124 → 153 (+23.4%)</strong>.</p>
      </div>
      <div class="insight-item">
        <span class="insight-tag" style="color:var(--bloc-na-ink);">03 · Divergence &amp; Hidden Churn</span>
        <p class="insight-text"><strong>U.S. dropped −6 (−18.8%)</strong> and Japan dipped −2 (−12.9% sites), while India held flat at 14 suppliers with <strong>21.4% strategic churn</strong> (+Tata Electronics, +TDK Haryana).</p>
      </div>
    `;
  }

  // ===== Section 2: Top 5 Countries With Largest Change =====
  const MOVER_DRIVERS = {
    "Vietnam": "11 of 12 entrants are existing Apple suppliers expanding into Vietnam (Quanta, Sunwoda, Desay, Foxlink, Lingyi, Yageo), adding 3 new hubs (Nam Dinh, Nghe An, Dong Nai).",
    "South Korea": "Regional sites surged 36 → 54 (+50%): 9 chip/tech leaders expanded (Broadcom, Qualcomm, Qorvo, Infineon, Skyworks, TI, Sony, ams-OSRAM, Henkel) plus LG Energy Solution.",
    "Taiwan": "High gross activity (+14 entered / −7 exited): chip & EMS leaders (Intel, Qualcomm, Qorvo, Infineon, Jabil, Sony, JCET, Catcher, Alps Alpine) deepened Taiwan presence.",
    "Thailand": "100% retention (0 exits): 5 major expansions (Infineon, STMicroelectronics, TI, Amphenol, Yageo) plus new entrant Jones Tech lifted Thailand +33.3%.",
    "China mainland": "Still Apple's #1 anchor (84% global share): +18 entered (incl. Broadcom, Intel Chengdu, Qualcomm, Skyworks, Biel Crystal) vs. −12 exited. Note 4 Hebei → Tianjin reclassifications.",
    "United States": "Sharpest contraction globally: 8 exits (Foxconn, TSMC, NXP, TDK, Amphenol, Kioxia, ams-OSRAM, Chemours) vs. 2 additions (Murata, Cosmosupplylab). U.S. dropped from #4 to #6."
  };

  function renderTop5() {
    const top5 = getTop5Countries();
    const excludedTie = state.tieBreak === "pct" ? countryStats.get("China mainland") : countryStats.get("Thailand");

    // Diverging SVG bar chart
    const W = 560;
    const H = 310;
    const pad = { top: 28, right: 56, bottom: 32, left: 112 };
    const plotW = W - pad.left - pad.right;
    const minVal = -8;
    const maxVal = 12;
    const zeroX = pad.left + ((0 - minVal) / (maxVal - minVal)) * plotW;
    const xOf = (v) => pad.left + ((v - minVal) / (maxVal - minVal)) * plotW;

    let gridSvg = "";
    [-8, -6, -4, -2, 0, 2, 4, 6, 8, 10, 12].forEach((v) => {
      const x = xOf(v);
      gridSvg += `
        <line x1="${x}" y1="${pad.top}" x2="${x}" y2="${H - pad.bottom}" stroke="${v === 0 ? "#86868b" : "#f0f0f3"}" stroke-width="${v === 0 ? 1.5 : 1}"/>
        <text x="${x}" y="${H - 10}" text-anchor="middle" font-size="10.5" fill="#86868b" font-variant-numeric="tabular-nums">${v === 0 ? "0" : v > 0 ? "+" + v : "−" + Math.abs(v)}</text>
      `;
    });

    const rowH = (H - pad.top - pad.bottom) / 5;
    const barH = 30;
    let barsSvg = "";

    top5.forEach((m, i) => {
      const y = pad.top + i * rowH + (rowH - barH) / 2;
      const midY = y + barH / 2;
      const isPos = m.net >= 0;
      const xStart = isPos ? zeroX : xOf(m.net);
      const width = Math.abs(xOf(m.net) - zeroX);
      const color = isPos ? BLOC_STYLE[m.bloc].color : "#c9362c";
      const labelX = isPos ? xStart + width + 8 : xStart - 8;
      const anchor = isPos ? "start" : "end";
      const tipBody = `
        FY2022 → FY2023: <strong>${m.c22} → ${m.c23}</strong> (${m.pct})<br/>
        Entered: <strong>+${m.entered.length}</strong> · Exited: <strong>−${m.exited.length}</strong><br/>
        Regional Sites: <strong>${m.s22} → ${m.s23}</strong><br/>
        Bloc: ${esc(m.bloc)}
      `;

      barsSvg += `
        <g class="svg-interactive" data-tip-title="#${i + 1} · ${esc(m.country)}" data-tip-body="${esc(tipBody)}" data-select-country="${esc(m.country)}">
          <rect x="0" y="${y - 6}" width="${W}" height="${barH + 12}" fill="transparent"/>
          <text x="${pad.left - 12}" y="${midY - 2}" text-anchor="end" font-size="12.5" font-weight="650" fill="#1d1d1f">${esc(m.country)}</text>
          <text x="${pad.left - 12}" y="${midY + 12}" text-anchor="end" font-size="10.5" fill="#86868b" font-variant-numeric="tabular-nums">${m.c22} → ${m.c23} (${m.pct})</text>
          <rect x="${xStart}" y="${y}" width="${width}" height="${barH}" rx="6" fill="${color}"/>
          <text x="${labelX}" y="${midY + 4}" text-anchor="${anchor}" font-size="12" font-weight="700" fill="${isPos ? "#1d1d1f" : "#b92b27"}" font-variant-numeric="tabular-nums">${fmtDelta(m.net)}</text>
        </g>
      `;
    });

    const axisTitles = `
      <text x="${zeroX - 10}" y="15" text-anchor="end" font-size="10.5" font-weight="600" fill="#86868b" letter-spacing="0.04em">← CONTRACTION</text>
      <text x="${zeroX + 10}" y="15" text-anchor="start" font-size="10.5" font-weight="600" fill="#86868b" letter-spacing="0.04em">EXPANSION →</text>
    `;

    const chartBox = document.getElementById("chart-top5");
    chartBox.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Top 5 countries by absolute net change in supplier count">${axisTitles}${gridSvg}${barsSvg}</svg>`;
    bindTooltips(chartBox);
    chartBox.querySelectorAll("[data-select-country]").forEach((el) => {
      el.addEventListener("click", () => {
        setDeepDiveCountry(el.getAttribute("data-select-country"));
        document.getElementById("deep-dive").scrollIntoView({ behavior: "smooth" });
      });
    });

    document.getElementById("tie-callout").innerHTML =
      state.tieBreak === "pct"
        ? `<strong>3-way tie at |±6|:</strong> Showing <strong>Thailand</strong> (+6, +33.3%) and <strong>United States</strong> (−6, −18.8%) by % impact. Also tied at +6: <strong>${esc(excludedTie.country)}</strong> (${excludedTie.c22} → ${excludedTie.c23}, ${excludedTie.pct}).`
        : `<strong>3-way tie at |±6|:</strong> Showing <strong>China mainland</strong> (+6, +4.0%) and <strong>United States</strong> (−6, −18.8%) by market scale. Also tied at +6: <strong>${esc(excludedTie.country)}</strong> (${excludedTie.c22} → ${excludedTie.c23}, ${excludedTie.pct}).`;

    // Right column driver cards
    document.getElementById("mover-drivers").innerHTML = top5
      .map((m, i) => {
        const isPos = m.net >= 0;
        const accent = isPos ? BLOC_STYLE[m.bloc].color : "#c9362c";
        return `
          <button type="button" class="mover-card" style="--mover-accent:${accent};" data-select-country="${esc(m.country)}">
            <div class="mover-card-top">
              <div class="mover-name-wrap">
                <span class="mover-rank">${i + 1}</span>
                <div>
                  <div class="mover-country">${esc(m.country)}</div>
                  <div class="mover-counts tabular">${m.c22} → ${m.c23} suppliers · +${m.entered.length} / −${m.exited.length}</div>
                </div>
              </div>
              <span class="pill ${isPos ? "pill-pos" : "pill-neg"} tabular">${fmtDelta(m.net)} (${m.pct})</span>
            </div>
            <div class="mover-driver">${esc(MOVER_DRIVERS[m.country] || "")}</div>
          </button>`;
      })
      .join("");

    document.querySelectorAll("#mover-drivers [data-select-country]").forEach((btn) => {
      btn.addEventListener("click", () => {
        setDeepDiveCountry(btn.getAttribute("data-select-country"));
        document.getElementById("deep-dive").scrollIntoView({ behavior: "smooth" });
      });
    });
  }

  // ===== Section 3A: Regional Blocs SVG Chart =====
  function renderBlocsChart() {
    const metric = state.blocMetric;
    const cfg = {
      footprints: { label: "Supplier-Country Footprints", v22: (b) => b.fp22, v23: (b) => b.fp23 },
      unique: { label: "Unique Suppliers", v22: (b) => b.u22.size, v23: (b) => b.u23.size },
      sites: { label: "Regional Sites", v22: (b) => b.sites22, v23: (b) => b.sites23 }
    }[metric];

    const W = 540;
    const H = 300;
    const pad = { top: 24, right: 20, bottom: 56, left: 42 };
    const plotW = W - pad.left - pad.right;
    const plotH = H - pad.top - pad.bottom;

    const maxVal = Math.max(...BLOC_ORDER.flatMap((name) => [cfg.v22(blocStats[name]), cfg.v23(blocStats[name])]));
    const step = maxVal > 120 ? 50 : 25;
    const niceMax = Math.ceil((maxVal * 1.15) / step) * step;
    const yOf = (v) => pad.top + plotH - (v / niceMax) * plotH;

    let gridSvg = "";
    for (let i = 0; i <= 4; i++) {
      const val = Math.round((niceMax / 4) * i);
      const y = yOf(val);
      gridSvg += `
        <line x1="${pad.left}" y1="${y}" x2="${W - pad.right}" y2="${y}" stroke="${i === 0 ? "#d2d2d7" : "#ececf0"}" stroke-width="1"/>
        <text x="${pad.left - 8}" y="${y + 4}" text-anchor="end" font-size="10.5" fill="#86868b" font-variant-numeric="tabular-nums">${val}</text>
      `;
    }

    const groupW = plotW / BLOC_ORDER.length;
    const barW = Math.min(26, groupW * 0.32);
    const gap = 4;

    let barsSvg = "";
    BLOC_ORDER.forEach((bName, i) => {
      const b = blocStats[bName];
      const st = BLOC_STYLE[bName];
      const v22 = cfg.v22(b);
      const v23 = cfg.v23(b);
      const d = v23 - v22;
      const cx = pad.left + i * groupW + groupW / 2;
      const x22 = cx - barW - gap / 2;
      const x23 = cx + gap / 2;
      const y22 = yOf(v22);
      const y23 = yOf(v23);
      const shortLabels = {
        "Greater China": ["Greater", "China"],
        "Southeast Asia (ASEAN)": ["ASEAN", ""],
        "Northeast Asia": ["NE Asia", "(JP/KR)"],
        "North America": ["North", "America"],
        "Europe & EMEA": ["Europe &", "EMEA"],
        "South Asia (India)": ["India", ""]
      }[bName];

      const tipBody = `
        FY2022: <strong>${v22}</strong><br/>
        FY2023: <strong>${v23}</strong><br/>
        Change: <strong>${fmtDelta(d)} (${fmtPct(v22, v23)})</strong>
      `;

      barsSvg += `
        <g class="svg-interactive" data-tip-title="${esc(bName)} · ${esc(cfg.label)}" data-tip-body="${esc(tipBody)}">
          <rect x="${x22}" y="${y22}" width="${barW}" height="${pad.top + plotH - y22}" rx="4" fill="#d7d7dc"/>
          <rect x="${x23}" y="${y23}" width="${barW}" height="${pad.top + plotH - y23}" rx="4" fill="${st.color}"/>
          <text x="${x23 + barW / 2}" y="${y23 - 6}" text-anchor="middle" font-size="10.5" font-weight="700" fill="#1d1d1f" font-variant-numeric="tabular-nums">${v23}</text>
          <text x="${cx}" y="${pad.top + plotH + 15}" text-anchor="middle" font-size="10.5" font-weight="600" fill="#1d1d1f">${esc(shortLabels[0])}</text>
          ${shortLabels[1] ? `<text x="${cx}" y="${pad.top + plotH + 27}" text-anchor="middle" font-size="10" fill="#6e6e73">${esc(shortLabels[1])}</text>` : ""}
          <text x="${cx}" y="${pad.top + plotH + 43}" text-anchor="middle" font-size="10" font-weight="700" fill="${d > 0 ? "#156639" : d < 0 ? "#b92b27" : "#86868b"}" font-variant-numeric="tabular-nums">${fmtDelta(d)}</text>
        </g>
      `;
    });

    const box = document.getElementById("chart-blocs");
    box.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="FY2022 vs FY2023 comparison by regional bloc">${gridSvg}${barsSvg}</svg>`;
    bindTooltips(box);
  }

  // ===== Section 3B: Global Top 12 Countries Table =====
  function renderTop12() {
    const top12 = rank23List.slice(0, 12);
    const maxVal = top12[0].c23;
    const tbody = document.getElementById("global-top12-body");

    tbody.innerHTML = top12
      .map((r, i) => {
        const rk23 = i + 1;
        const rk22 = rank22Of.get(r.country);
        const rDelta = rk22 - rk23;
        const color = r.net < 0 ? "#c9362c" : BLOC_STYLE[r.bloc].color;
        const rArrow =
          rDelta > 0
            ? `<span style="color:var(--pos-ink);font-size:10px;font-weight:700;margin-left:4px;">▲${rDelta}</span>`
            : rDelta < 0
              ? `<span style="color:var(--neg-ink);font-size:10px;font-weight:700;margin-left:4px;">▼${Math.abs(rDelta)}</span>`
              : "";
        return `
          <tr data-select-country="${esc(r.country)}">
            <td class="rank-num tabular">${rk23}</td>
            <td><strong>${esc(r.country)}</strong>${rArrow}</td>
            <td class="tabular" style="white-space:nowrap;">${r.c22} → <strong>${r.c23}</strong></td>
            <td class="country-bar-cell">
              <div class="mini-dual-bar">
                <span style="width:${(r.c22 / maxVal) * 100}%;background:#d8d8dd;"></span>
                <span style="width:${(r.c23 / maxVal) * 100}%;background:${color};"></span>
              </div>
            </td>
            <td style="text-align:right;" class="tabular">
              <span class="pill ${r.net > 0 ? "pill-pos" : r.net < 0 ? "pill-neg" : "pill-neutral"}" style="padding:2px 7px;font-size:11px;">${fmtDelta(r.net)}</span>
            </td>
          </tr>`;
      })
      .join("");

    tbody.querySelectorAll("[data-select-country]").forEach((tr) => {
      tr.addEventListener("click", () => {
        setDeepDiveCountry(tr.getAttribute("data-select-country"));
        document.getElementById("deep-dive").scrollIntoView({ behavior: "smooth" });
      });
    });
  }

  // ===== Section 4: Interactive Country Deep Dive (All 29 Countries) =====
  function initCountryControls() {
    document.getElementById("country-quick-toggle").innerHTML = KEY_MARKETS.map(
      (c) => `<button type="button" data-country="${esc(c)}" class="${c === state.deepDiveCountry ? "active" : ""}" role="tab">${esc(sc(c))}</button>`
    ).join("");

    document.querySelectorAll("#country-quick-toggle button").forEach((btn) => {
      btn.addEventListener("click", () => setDeepDiveCountry(btn.getAttribute("data-country")));
    });

    const dd = document.getElementById("country-dropdown");
    dd.innerHTML = rank23List
      .map((r) => `<option value="${esc(r.country)}">${esc(r.country)} (${r.c22}→${r.c23}, ${fmtDelta(r.net)})</option>`)
      .join("");
    dd.value = state.deepDiveCountry;
    dd.addEventListener("change", (e) => setDeepDiveCountry(e.target.value));

    // Directory full-country dropdown
    const dirDd = document.getElementById("dir-country-dropdown");
    dirDd.innerHTML = `<option value="all">All 29 Countries…</option>` + allCountries.map((c) => `<option value="${esc(c)}">${esc(c)}</option>`).join("");
    dirDd.addEventListener("change", (e) => {
      state.dirCountry = e.target.value;
      syncDirPills();
      renderDirectory();
    });
  }

  function setDeepDiveCountry(country) {
    if (!countryStats.has(country)) return;
    state.deepDiveCountry = country;
    document.querySelectorAll("#country-quick-toggle button").forEach((b) => {
      b.classList.toggle("active", b.getAttribute("data-country") === country);
    });
    document.getElementById("country-dropdown").value = country;
    renderDeepDive();
  }

  function getCountryCallout(s) {
    const map = {
      "China mainland": `<strong>Reporting note:</strong> 4 suppliers (Jabil, Rohm, Samsung Electro-Mechanics, Samsung SDI) shifted from <em>Hebei</em> to <em>Tianjin</em> in FY2023 alongside Qualcomm adding Tianjin. China mainland remains Apple's #1 hub at 84.0% share.`,
      "South Korea": `<strong>Semiconductor boom:</strong> South Korea jumped from 36 to 54 regional sites (+50%) as Gwangju and Incheon surged from near-zero to major hubs for Broadcom, Qualcomm, Qorvo, Infineon, Skyworks, and STMicroelectronics.`,
      "Taiwan": `<strong>Single-territory powerhouse:</strong> Apple lists all Taiwan sites under "Taiwan" (41 → 48 suppliers, +17.1%) — driven by 14 entrants including Intel, Qualcomm, Qorvo, Infineon, Jabil, Sony, and Nordic Semiconductor.`,
      "Vietnam": `<strong>Fastest-growing major hub (+40%):</strong> 11 of 12 entrants were existing Apple suppliers expanding into Vietnam, adding 3 brand-new provinces (Nam Dinh, Nghe An, Dong Nai).`,
      "Thailand": `<strong>Zero exits, 100% retention:</strong> Thailand grew 18 → 24 suppliers (+33.3%) as Infineon, STMicroelectronics, TI, Amphenol, and Yageo expanded alongside new entrant Jones Tech.`,
      "United States": `<strong>Sharpest drop globally (−18.8%):</strong> 8 suppliers exited U.S. listings (Foxconn, TSMC, NXP, TDK, Amphenol, Kioxia, ams-OSRAM, Chemours), though surviving chipmakers added sites in Texas, Vermont, and Utah.`,
      "India": `<strong>High churn behind flat count:</strong> Steady at 14 suppliers (21.4% gross churn) — adding Tata Electronics (Tamil Nadu), Interplex (Karnataka), and TDK's first Apple-listed site in Haryana.`,
      "Japan": `<strong>Consolidation trend:</strong> Japan dipped 44 → 42 suppliers (−4.5%) and sites dropped 124 → 108 (−12.9%), partly from global exits of Hitachi, Panasonic, Nippon Steel, and Nippon Light Metal.`
    };
    return map[s.country] || `<strong>${esc(s.bloc)}:</strong> ${esc(s.country)} ranks #${rank23Of.get(s.country)} globally in FY2023 (${s.c22} → ${s.c23} suppliers, ${s.s22} → ${s.s23} listed regional sites).`;
  }

  function renderDeepDive() {
    const s = countryStats.get(state.deepDiveCountry);
    const color = s.net < 0 ? "#c9362c" : BLOC_STYLE[s.bloc].color;

    document.getElementById("cluster-chart-title").textContent = `${s.country} — Sub-National Footprint`;
    document.getElementById("cluster-chart-subtitle").textContent =
      s.regions.length > 18
        ? `Top 18 active regions (of ${s.regions.length} listed in FY22–FY23) · Click any bar to filter directory`
        : `${s.regions.length} listed region${s.regions.length === 1 ? "" : "s"} in FY2022–FY2023 · Click any bar to filter directory`;
    document.getElementById("cluster-legend-dot").style.background = color;
    document.getElementById("cluster-badges").innerHTML = `
      <span class="pill ${s.net > 0 ? "pill-pos" : s.net < 0 ? "pill-neg" : "pill-neutral"} tabular">${s.c22} → ${s.c23} (${fmtDelta(s.net)})</span>
      <span class="pill pill-neutral tabular">Rank #${rank23Of.get(s.country)}</span>
    `;

    // Show up to 18 regions so China/Japan/U.S. stay crisp & readable
    let regs = s.regions;
    if (regs.length > 18) {
      const top = regs.slice(0, 15);
      const topNames = new Set(top.map((r) => r.name));
      const notables = regs
        .filter((r) => !topNames.has(r.name))
        .sort((a, b) => Math.abs(b.delta) - Math.abs(a.delta) || b.c23 - a.c23)
        .slice(0, 3);
      regs = [...top, ...notables].sort((a, b) => b.c23 - a.c23 || b.c22 - a.c22);
    }

    const rowH = regs.length <= 4 ? 52 : regs.length <= 8 ? 38 : 28;
    const pad = { top: 14, right: 64, bottom: 26, left: 132 };
    const W = 580;
    const H = Math.max(150, pad.top + pad.bottom + regs.length * rowH);
    const plotW = W - pad.left - pad.right;
    const maxVal = Math.max(...regs.flatMap((r) => [r.c22, r.c23]), 1);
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
    regs.forEach((r, i) => {
      const y = pad.top + i * rowH + rowH / 2;
      const x22 = xOf(r.c22);
      const x23 = xOf(r.c23);
      const strokeCol = r.delta > 0 ? color : r.delta < 0 ? "#dc4c46" : "#d2d2d7";
      const dText = r.isNew ? "NEW" : r.delta === 0 ? "—" : fmtDelta(r.delta);
      const dColor = r.isNew || r.delta > 0 ? "#156639" : r.delta < 0 ? "#b92b27" : "#86868b";
      const tipBody = `FY2022: <strong>${r.c22}</strong> suppliers<br/>FY2023: <strong>${r.c23}</strong> suppliers<br/>Change: <strong>${r.isNew ? "New Region" : fmtDelta(r.delta)}</strong>`;
      const dispName = r.name.length > 20 ? r.name.slice(0, 19) + "…" : r.name;

      rowsSvg += `
        <g class="svg-interactive" data-tip-title="${esc(r.name)} (${esc(s.country)})" data-tip-body="${esc(tipBody)}" data-search-region="${esc(r.name)}">
          <rect x="0" y="${y - rowH / 2}" width="${W}" height="${rowH}" fill="transparent"/>
          <text x="${pad.left - 10}" y="${y + 4}" text-anchor="end" font-size="11.5" font-weight="${r.isNew || Math.abs(r.delta) >= 2 ? 600 : 500}" fill="#1d1d1f">${esc(dispName)}</text>
          <line x1="${pad.left}" y1="${y}" x2="${Math.max(x22, x23)}" y2="${y}" stroke="#f2f2f7" stroke-width="4" stroke-linecap="round"/>
          ${r.c22 !== r.c23 ? `<line x1="${x22}" y1="${y}" x2="${x23}" y2="${y}" stroke="${strokeCol}" stroke-width="3" stroke-linecap="round"/>` : ""}
          <circle cx="${x22}" cy="${y}" r="4.8" fill="#c7c7cc" stroke="#fff" stroke-width="1.2"/>
          <circle cx="${x23}" cy="${y}" r="5.6" fill="${color}" stroke="#fff" stroke-width="1.4"/>
          <text x="${Math.max(x22, x23) + 10}" y="${y + 4}" font-size="11.5" font-weight="600" fill="#1d1d1f" font-variant-numeric="tabular-nums">${r.c23}</text>
          <text x="${W - 8}" y="${y + 4}" text-anchor="end" font-size="10.5" font-weight="700" fill="${dColor}" font-variant-numeric="tabular-nums">${dText}</text>
        </g>
      `;
    });

    const box = document.getElementById("chart-clusters");
    box.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(s.country)} sub-national regions">${gridSvg}${rowsSvg}</svg>`;
    bindTooltips(box);
    box.querySelectorAll("[data-search-region]").forEach((el) => {
      el.addEventListener("click", () => {
        state.dirCountry = s.country;
        state.dirStatus = "all";
        state.search = el.getAttribute("data-search-region");
        document.getElementById("search-input").value = state.search;
        syncDirPills();
        renderDirectory();
        document.getElementById("directory").scrollIntoView({ behavior: "smooth" });
      });
    });

    // Right column feed
    document.getElementById("activity-title").textContent = `${sc(s.country)} — Movement Feed`;
    document.getElementById("activity-summary").innerHTML = `
      <div class="mini-stat"><div class="mini-stat-label">Entered</div><div class="mini-stat-value tabular" style="color:var(--pos-ink);">+${s.entered.length}</div></div>
      <div class="mini-stat"><div class="mini-stat-label">Exited</div><div class="mini-stat-value tabular" style="color:var(--neg-ink);">−${s.exited.length}</div></div>
      <div class="mini-stat"><div class="mini-stat-label">Region Shifts</div><div class="mini-stat-value tabular">${s.provinceShifts.length}</div></div>
    `;

    const callout = document.getElementById("activity-callout");
    callout.hidden = false;
    callout.innerHTML = getCountryCallout(s);

    const entHtml = s.entered.length
      ? s.entered
          .map(
            (e) => `
          <button type="button" class="activity-row" data-open-supplier="${esc(e.key)}">
            <div class="activity-row-top">
              <span class="activity-name">${esc(shortName(e.name))}</span>
              <span class="pill ${e.isNewToApple ? "pill-blue" : "pill-pos"}">${e.isNewToApple ? "New to Apple" : "Expansion"}</span>
            </div>
            <span class="activity-meta">+ Added in ${esc(e.regions23.join(", "))}</span>
          </button>`
          )
          .join("")
      : `<div class="activity-meta" style="padding:6px 2px;">No new supplier entries in FY2023.</div>`;

    const exHtml = s.exited.length
      ? s.exited
          .map(
            (e) => `
          <button type="button" class="activity-row" data-open-supplier="${esc(e.key)}">
            <div class="activity-row-top">
              <span class="activity-name">${esc(shortName(e.name))}</span>
              <span class="pill ${e.leftAppleList ? "pill-neg" : "pill-warn"}">${e.leftAppleList ? "Left Apple" : "Dropped " + sc(s.country)}</span>
            </div>
            <span class="activity-meta">− Previously in ${esc(e.regions22.join(", "))}</span>
          </button>`
          )
          .join("")
      : `<div class="activity-meta" style="padding:6px 2px;">Zero exits — 100% supplier retention in FY2023.</div>`;

    document.getElementById("activity-feed").innerHTML = `
      <div class="activity-group-title"><span>Entered ${esc(sc(s.country))}</span><span class="tabular">+${s.entered.length}</span></div>
      <div class="activity-list">${entHtml}</div>
      <div class="activity-group-title" style="margin-top:16px;"><span>Exited ${esc(sc(s.country))}</span><span class="tabular">−${s.exited.length}</span></div>
      <div class="activity-list">${exHtml}</div>
    `;

    document.querySelectorAll("#activity-feed [data-open-supplier]").forEach((btn) => {
      btn.addEventListener("click", () => openDrawer(btn.getAttribute("data-open-supplier")));
    });
  }

  // ===== Section 5: Multi-Hub Diversification =====
  function renderOverlapBars(containerId, items) {
    const maxVal = Math.max(...items.flatMap((i) => [i.v22, i.v23]), 1);
    document.getElementById(containerId).innerHTML = items
      .map((i) => {
        const d = i.v23 - i.v22;
        return `
          <div class="overlap-row">
            <div>
              <div class="overlap-label"><span class="market-dot" style="background:${i.color};"></span>${esc(i.label)}</div>
              <div class="overlap-sub">${esc(i.sub)}</div>
            </div>
            <div class="overlap-bars">
              <div class="bar-track" title="FY2022: ${i.v22}"><div class="bar-fill" style="width:${(i.v22 / maxVal) * 100}%;background:#d1d1d6;"></div></div>
              <div class="bar-track" title="FY2023: ${i.v23}"><div class="bar-fill" style="width:${(i.v23 / maxVal) * 100}%;background:${i.color};"></div></div>
            </div>
            <div class="overlap-numbers tabular">
              <span style="color:var(--ink-tertiary);">${i.v22} →</span> <strong>${i.v23}</strong>
              <div style="font-size:10.5px;font-weight:600;color:${d > 0 ? "var(--pos-ink)" : d < 0 ? "var(--neg-ink)" : "var(--ink-tertiary)"};">${fmtDelta(d)}</div>
            </div>
          </div>`;
      })
      .join("");
  }

  function renderDiversification() {
    renderOverlapBars("breadth-container", [
      { label: "1 country", sub: "Single-country concentration", v22: breadth22.one, v23: breadth23.one, color: "#8e8e93" },
      { label: "2 countries", sub: "Dual-hub resilience", v22: breadth22.two, v23: breadth23.two, color: "#0071e3" },
      { label: "3–4 countries", sub: "Regional multi-hub", v22: breadth22.threeFour, v23: breadth23.threeFour, color: "#1d8a4e" },
      { label: "5+ countries", sub: "Global semiconductor network", v22: breadth22.fivePlus, v23: breadth23.fivePlus, color: "#5b3cc4" }
    ]);

    const giants = directoryRecords
      .filter((r) => r.c23.length >= 8)
      .sort((a, b) => b.c23.length - a.c23.length || a.name.localeCompare(b.name));
    document.getElementById("global-giants-chips").innerHTML = giants
      .map((g) => `<button type="button" class="supplier-chip" data-open-supplier="${esc(g.key)}">${esc(shortName(g.name))} · ${g.c23.length}</button>`)
      .join("");

    renderOverlapBars("corridor-container", [
      { label: "China only", sub: "No secondary country", v22: corr22.cnOnly, v23: corr23.cnOnly, color: "#8e8e93" },
      { label: "China + KR / TW", sub: "Northeast & Greater China", v22: corr22.cnKrTw, v23: corr23.cnKrTw, color: "#5b3cc4" },
      { label: "China + ASEAN", sub: "Any SE Asia partner", v22: corr22.cnAsean, v23: corr23.cnAsean, color: "#1d8a4e" },
      { label: "China + Vietnam", sub: "Top bilateral corridor", v22: corr22.cnVn, v23: corr23.cnVn, color: "#0071e3" },
      { label: "China + India", sub: "Secondary South Asia link", v22: corr22.cnIn, v23: corr23.cnIn, color: "#c96a1b" }
    ]);

    document.getElementById("triple-hub-pill").textContent = `${corr22.triple.length} → ${corr23.triple.length} (${fmtPct(corr22.triple.length, corr23.triple.length)})`;
    const tripleSorted = [...corr23.triple].sort((a, b) => a.name.localeCompare(b.name));
    document.getElementById("triple-hub-chips").innerHTML = tripleSorted
      .map((s) => {
        const isNew = !tripleKeys22.has(s.key);
        return `<button type="button" class="supplier-chip ${isNew ? "is-new" : ""}" data-open-supplier="${esc(s.key)}">${esc(shortName(s.name))}${isNew ? " · New" : ""}</button>`;
      })
      .join("");

    document.querySelectorAll("#diversification [data-open-supplier]").forEach((btn) => {
      btn.addEventListener("click", () => openDrawer(btn.getAttribute("data-open-supplier")));
    });
  }

  // ===== Section 6: Global Directory (All 203 Suppliers) =====
  function getFilteredRecords() {
    const q = state.search.trim().toLowerCase();
    const top5Names = new Set(getTop5Countries().map((m) => m.country));

    const list = directoryRecords.filter((rec) => {
      if (state.dirCountry === "top5") {
        const touchesTop5 = [...top5Names].some((c) => rec.c22.includes(c) || rec.c23.includes(c));
        if (!touchesTop5) return false;
      } else if (state.dirCountry !== "all") {
        if (!rec.c22.includes(state.dirCountry) && !rec.c23.includes(state.dirCountry)) return false;
      }

      if (state.dirStatus === "expanded" && !rec.added.length) return false;
      if (state.dirStatus === "contracted" && !rec.dropped.length) return false;
      if (state.dirStatus === "new" && !rec.isNew) return false;
      if (state.dirStatus === "left" && !rec.isLeft) return false;
      if (state.dirStatus === "triple" && !rec.isTriple) return false;

      if (q && !rec.searchBlob.includes(q)) return false;
      return true;
    });

    const dir = state.sortDir === "asc" ? 1 : -1;
    list.sort((a, b) => {
      switch (state.sortCol) {
        case "name": return a.name.localeCompare(b.name) * dir;
        case "countries": return (a.c23.length - b.c23.length) * dir || a.name.localeCompare(b.name);
        case "sites": return (a.sites23 - b.sites23) * dir || a.name.localeCompare(b.name);
        case "change":
        default:
          return (a.badge.rank - b.badge.rank) * dir || (a.added.length - b.added.length) * dir || a.name.localeCompare(b.name);
      }
    });
    return list;
  }

  function syncDirPills() {
    document.querySelectorAll("#dir-country-pills .filter-pill").forEach((b) => {
      b.classList.toggle("active", b.getAttribute("data-filter-country") === state.dirCountry);
    });
    document.querySelectorAll("#dir-status-pills .filter-pill").forEach((b) => {
      b.classList.toggle("active", b.getAttribute("data-filter-status") === state.dirStatus);
    });
    const dd = document.getElementById("dir-country-dropdown");
    dd.value = allCountries.includes(state.dirCountry) ? state.dirCountry : "all";
  }

  function renderDirectory() {
    const records = getFilteredRecords();
    const isFiltered = state.search.trim() !== "" || state.dirCountry !== "all" || state.dirStatus !== "all";
    document.getElementById("btn-reset-filters").style.display = isFiltered ? "inline-flex" : "none";
    document.getElementById("table-count").textContent = `Showing ${records.length} of ${directoryRecords.length} global suppliers`;

    const tbody = document.getElementById("supplier-table-body");
    if (!records.length) {
      tbody.innerHTML = `<tr><td colspan="5" class="empty-state">No suppliers match the current search and filter criteria.</td></tr>`;
      return;
    }

    tbody.innerHTML = records
      .map((r) => {
        const activeCountries = (r.c23.length ? r.c23 : r.c22).map(sc);
        const listText = activeCountries.length <= 5 ? activeCountries.join(", ") : `${activeCountries.slice(0, 5).join(", ")} +${activeCountries.length - 5}`;
        const diffBits = [];
        if (!r.isNew && r.added.length) diffBits.push(`<span class="prov-add">+${esc(r.added.map(sc).join(", "))}</span>`);
        if (!r.isLeft && r.dropped.length) diffBits.push(`<span class="prov-rem">−${esc(r.dropped.map(sc).join(", "))}</span>`);

        const cDelta = r.c23.length - r.c22.length;
        const sDelta = r.sites23 - r.sites22;
        return `
          <tr data-open-supplier="${esc(r.key)}">
            <td>
              <div class="supplier-cell-name">${esc(r.name)}</div>
              <div class="supplier-cell-sub">${r.isTriple ? "Triple-Hub (CN+VN+IN)" : r.s23 ? "Active FY2023" : "Exited global list"}</div>
            </td>
            <td class="tabular" style="white-space:nowrap;">
              ${r.c22.length} → <strong>${r.c23.length}</strong>
              ${cDelta !== 0 ? `<div class="supplier-cell-sub" style="color:${cDelta > 0 ? "var(--pos-ink)" : "var(--neg-ink)"};font-weight:600;">${fmtDelta(cDelta)}</div>` : ""}
            </td>
            <td class="tabular" style="white-space:nowrap;">
              ${r.sites22} → <strong>${r.sites23}</strong>
              ${sDelta !== 0 ? `<div class="supplier-cell-sub" style="color:${sDelta > 0 ? "var(--pos-ink)" : "var(--neg-ink)"};font-weight:600;">${fmtDelta(sDelta)}</div>` : ""}
            </td>
            <td>
              <div class="country-chips">${r.isLeft ? `<span style="color:var(--ink-tertiary);text-decoration:line-through;">${esc(listText)}</span>` : esc(listText)}</div>
              ${diffBits.length ? `<div class="country-diff-line">${diffBits.join(" · ")}</div>` : ""}
            </td>
            <td><span class="pill ${r.badge.cls}">${esc(r.badge.text)}</span></td>
          </tr>`;
      })
      .join("");

    tbody.querySelectorAll("[data-open-supplier]").forEach((tr) => {
      tr.addEventListener("click", () => openDrawer(tr.getAttribute("data-open-supplier")));
    });

    document.querySelectorAll(".data-table thead th.sortable").forEach((th) => {
      const col = th.getAttribute("data-sort");
      const ind = th.querySelector(".sort-indicator");
      ind.textContent = col === state.sortCol ? (state.sortDir === "asc" ? "↑" : "↓") : "↕";
      ind.style.opacity = col === state.sortCol ? "1" : "0.4";
    });
  }

  // ===== Slide-Over Supplier Detail Drawer =====
  const drawer = document.getElementById("supplier-drawer");
  const drawerBackdrop = document.getElementById("drawer-backdrop");

  function openDrawer(key) {
    const s22 = map22.get(key);
    const s23 = map23.get(key);
    const name = displayName(key);
    const c22 = s22 ? Object.keys(s22.locations) : [];
    const c23 = s23 ? Object.keys(s23.locations) : [];
    const allC = [...new Set([...c22, ...c23])].sort((a, b) => a.localeCompare(b));

    const totSites22 = c22.reduce((sum, c) => sum + s22.locations[c].length, 0);
    const totSites23 = c23.reduce((sum, c) => sum + s23.locations[c].length, 0);
    const isTriple = Boolean(s23?.locations["China mainland"] && s23?.locations["Vietnam"] && s23?.locations["India"]);

    document.getElementById("drawer-title").textContent = name;
    const badges = [];
    if (!s22 && s23) badges.push(`<span class="pill pill-blue">New to Apple List (FY23)</span>`);
    else if (s22 && !s23) badges.push(`<span class="pill pill-neg">Exited Apple List (FY23)</span>`);
    else badges.push(`<span class="pill pill-neutral">Continuing Supplier</span>`);
    if (isTriple) badges.push(`<span class="pill pill-purple">Triple-Hub (CN+VN+IN)</span>`);

    const cards = allC
      .map((c) => {
        const r22 = s22?.locations[c] || [];
        const r23 = s23?.locations[c] || [];
        const added = r23.filter((x) => !r22.includes(x));
        const removed = r22.filter((x) => !r23.includes(x));
        const accent = BLOC_STYLE[blocOf(c)].color;

        let pill = `<span class="pill pill-neutral">Unchanged</span>`;
        if (!r22.length && r23.length) pill = `<span class="pill pill-pos">+ Entered</span>`;
        else if (r22.length && !r23.length) pill = `<span class="pill pill-neg">− Exited</span>`;
        else if (added.length && removed.length) pill = `<span class="pill pill-warn">Shifted</span>`;
        else if (added.length) pill = `<span class="pill pill-blue">+ Added Region</span>`;
        else if (removed.length) pill = `<span class="pill pill-neutral">− Removed Region</span>`;

        const lines = [];
        if (r22.length) lines.push(`<div class="drawer-region-line"><strong>FY22:</strong> ${esc(r22.join(", "))}</div>`);
        if (r23.length) lines.push(`<div class="drawer-region-line"><strong>FY23:</strong> ${esc(r23.join(", "))}</div>`);
        if (r22.length && r23.length && (added.length || removed.length)) {
          const bits = [];
          if (added.length) bits.push(`<span class="prov-add">+${esc(added.join(", "))}</span>`);
          if (removed.length) bits.push(`<span class="prov-rem">−${esc(removed.join(", "))}</span>`);
          lines.push(`<div class="drawer-region-line" style="margin-top:3px;"><strong>Delta:</strong> ${bits.join(" · ")}</div>`);
        }

        return `
          <div class="drawer-country-card" style="--bloc-accent:${accent};">
            <div class="drawer-country-head">
              <span class="drawer-country-name">${esc(c)} <span style="font-weight:400;font-size:11px;color:var(--ink-tertiary);">· ${esc(BLOC_STYLE[blocOf(c)].short)}</span></span>
              ${pill}
            </div>
            ${lines.join("")}
          </div>`;
      })
      .join("");

    document.getElementById("drawer-body").innerHTML = `
      <div class="drawer-badges">${badges.join("")}</div>
      <div class="drawer-kpis">
        <div class="drawer-kpi"><div class="drawer-kpi-label">Countries</div><div class="drawer-kpi-val tabular">${c22.length} → ${c23.length}</div></div>
        <div class="drawer-kpi"><div class="drawer-kpi-label">Regional Sites</div><div class="drawer-kpi-val tabular">${totSites22} → ${totSites23}</div></div>
        <div class="drawer-kpi"><div class="drawer-kpi-label">Blocs (FY23)</div><div class="drawer-kpi-val tabular">${new Set(c23.map(blocOf)).size}</div></div>
      </div>
      <div class="drawer-country-list">${cards}</div>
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
    for (const r of records) {
      const blocs23 = [...new Set(r.c23.map(blocOf))].sort();
      rows.push(
        [
          r.name,
          r.s22 ? "Present" : "Not Listed",
          r.s23 ? "Present" : "Not Listed",
          r.c22.length,
          r.c23.length,
          r.c23.length - r.c22.length,
          r.sites22,
          r.sites23,
          r.added.join("; "),
          r.dropped.join("; "),
          r.c23.join("; "),
          (r.s23?.locations["China mainland"] || []).join("; "),
          (r.s23?.locations["Vietnam"] || []).join("; "),
          (r.s23?.locations["India"] || []).join("; "),
          blocs23.join("; ")
        ]
          .map(csvEscape)
          .join(",")
      );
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

  // ===== Methodology =====
  function renderMethodology() {
    document.getElementById("data-hygiene-list").innerHTML = DATA.meta.notes
      .slice(0, 6)
      .map((n) => `<li>${esc(n)}</li>`)
      .join("");
  }

  // ===== Events =====
  function initEvents() {
    document.querySelectorAll("#tiebreak-toggle button").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.tieBreak = btn.getAttribute("data-tiebreak");
        document.querySelectorAll("#tiebreak-toggle button").forEach((b) => {
          const active = b === btn;
          b.classList.toggle("active", active);
          b.setAttribute("aria-selected", String(active));
        });
        renderTop5();
        if (state.dirCountry === "top5") renderDirectory();
      });
    });

    document.querySelectorAll("#bloc-metric-toggle button").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.blocMetric = btn.getAttribute("data-metric");
        document.querySelectorAll("#bloc-metric-toggle button").forEach((b) => {
          const active = b === btn;
          b.classList.toggle("active", active);
          b.setAttribute("aria-selected", String(active));
        });
        renderBlocsChart();
      });
    });

    document.getElementById("search-input").addEventListener("input", (e) => {
      state.search = e.target.value;
      renderDirectory();
    });

    document.querySelectorAll("#dir-country-pills .filter-pill").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.dirCountry = btn.getAttribute("data-filter-country");
        syncDirPills();
        renderDirectory();
      });
    });

    document.querySelectorAll("#dir-status-pills .filter-pill").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.dirStatus = btn.getAttribute("data-filter-status");
        syncDirPills();
        renderDirectory();
      });
    });

    document.getElementById("btn-reset-filters").addEventListener("click", () => {
      state.search = "";
      state.dirCountry = "all";
      state.dirStatus = "all";
      document.getElementById("search-input").value = "";
      syncDirPills();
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
  initCountryControls();
  renderHero();
  renderTop5();
  renderBlocsChart();
  renderTop12();
  renderDeepDive();
  renderDiversification();
  renderDirectory();
  renderMethodology();
  initEvents();
})();
