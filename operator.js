// Atlas Craft Radar — 0-DH Operator Cockpit Logic
(function () {
  const cfg = window.ACR_CONFIG;
  const STORAGE_CAT = "acr_catalog_v1";
  const STORAGE_CRM = "acr_crm_v1";

  function showToast(msg) {
    const t = document.getElementById("toast");
    t.textContent = msg;
    t.classList.add("show");
    setTimeout(() => t.classList.remove("show"), 2600);
  }

  function copyText(txt, label = "Copied to clipboard!") {
    navigator.clipboard.writeText(txt).then(() => showToast(label)).catch(() => {
      const ta = document.createElement("textarea");
      ta.value = txt;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
      showToast(label);
    });
  }

  // ---- TABS ----
  document.getElementById("cockpit-tabs").addEventListener("click", e => {
    const btn = e.target.closest(".tab-btn");
    if (!btn) return;
    switchTab(btn.dataset.tab);
  });

  function switchTab(tabId) {
    document.querySelectorAll(".tab-btn").forEach(b => b.classList.toggle("active", b.dataset.tab === tabId));
    document.querySelectorAll(".tab-panel").forEach(p => p.classList.toggle("active", p.id === tabId));
  }

  // ---- TAB 1: CALCULATOR ----
  const calcNiche = document.getElementById("calc-niche");
  const calcShipping = document.getElementById("calc-shipping");
  const catNiche = document.getElementById("cat-niche");

  cfg.niches.forEach(n => {
    const o1 = document.createElement("option");
    o1.value = n.id;
    o1.textContent = `${n.name} (${n.tier})`;
    calcNiche.appendChild(o1);

    const o2 = document.createElement("option");
    o2.value = n.id;
    o2.textContent = n.name;
    catNiche.appendChild(o2);
  });

  Object.entries(cfg.shippingProfiles).forEach(([k, v]) => {
    const o = document.createElement("option");
    o.value = k;
    o.textContent = `${v.label} — ${v.transit}`;
    calcShipping.appendChild(o);
  });
  calcShipping.value = "eu_dhl";

  let lastCalc = null;

  function applyNichePreset() {
    const n = cfg.niches.find(x => x.id === calcNiche.value);
    if (!n) return;
    document.getElementById("calc-item-name").value = `${n.name} (${n.subtypes.split(",")[0]})`;
    document.getElementById("calc-mad").value = n.defaultMadCost;
    document.getElementById("calc-weight").value = n.defaultWeightKg;
    document.getElementById("calc-l").value = n.defaultDims[0];
    document.getElementById("calc-w").value = n.defaultDims[1];
    document.getElementById("calc-h").value = n.defaultDims[2];
    if (n.id === "zellige") calcShipping.value = "eu_groupage";
    recalculate();
  }

  function recalculate() {
    const qty = Math.max(1, parseFloat(document.getElementById("calc-qty").value) || 1);
    const madUnit = Math.max(0, parseFloat(document.getElementById("calc-mad").value) || 0);
    const packMad = Math.max(0, parseFloat(document.getElementById("calc-pack-mad").value) || 0);
    const weightUnit = Math.max(0.1, parseFloat(document.getElementById("calc-weight").value) || 1);
    const L = Math.max(1, parseFloat(document.getElementById("calc-l").value) || 30);
    const W = Math.max(1, parseFloat(document.getElementById("calc-w").value) || 30);
    const H = Math.max(1, parseFloat(document.getElementById("calc-h").value) || 20);
    const marginPct = Math.min(80, Math.max(10, parseFloat(document.getElementById("calc-margin").value) || 35));
    const shipProfile = cfg.shippingProfiles[calcShipping.value];

    const totalActualKg = weightUnit * qty;
    const dimKgUnit = (L * W * H) / 5000;
    const totalDimKg = dimKgUnit * qty;
    const chargeableKg = Math.max(totalActualKg, totalDimKg);

    const artisanMadTotal = madUnit * qty;
    const artisanEur = artisanMadTotal / cfg.fxRates.MAD_PER_EUR;
    const packEur = packMad / cfg.fxRates.MAD_PER_EUR;
    const shipEur = shipProfile.baseEur + chargeableKg * shipProfile.perKgEur;
    const hardCostEur = artisanEur + packEur + shipEur;

    const b2bEur = Math.ceil(hardCostEur / (1 - marginPct / 100));
    const profitEur = b2bEur - hardCostEur;
    const profitMad = profitEur * cfg.fxRates.MAD_PER_EUR;
    const b2bUsd = Math.ceil((b2bEur * cfg.fxRates.MAD_PER_EUR) / cfg.fxRates.MAD_PER_USD);
    // B2C retail covers ~15% Etsy/Shopify/Stripe fees + healthy margin
    const b2cEur = Math.ceil(b2bEur / 0.72);

    lastCalc = {
      name: document.getElementById("calc-item-name").value.trim() || "Moroccan Handcrafted Item",
      qty,
      b2bEur,
      b2bUsd,
      b2cEur,
      shipEur,
      profitEur,
      profitMad,
      transit: shipProfile.transit,
      shipLabel: shipProfile.label
    };

    document.getElementById("res-b2b-eur").textContent = `€${b2bEur.toLocaleString()}`;
    document.getElementById("res-b2b-usd").textContent = `≈ $${b2bUsd.toLocaleString()} USD landed`;
    document.getElementById("res-profit-eur").textContent = `€${Math.round(profitEur).toLocaleString()}`;
    document.getElementById("res-profit-mad").textContent = `≈ ${Math.round(profitMad).toLocaleString()} MAD net`;
    document.getElementById("res-b2c-eur").textContent = `€${b2cEur.toLocaleString()}`;
    document.getElementById("res-chargeable").textContent = `${chargeableKg.toFixed(1)} kg`;
    document.getElementById("res-dim-note").textContent =
      `Actual: ${totalActualKg.toFixed(1)} kg · Volumetric: ${totalDimKg.toFixed(1)} kg`;

    document.getElementById("tbl-artisan").textContent = `${artisanMadTotal.toLocaleString()} MAD (€${artisanEur.toFixed(0)})`;
    document.getElementById("tbl-pack").textContent = `${packMad.toLocaleString()} MAD (€${packEur.toFixed(0)})`;
    document.getElementById("tbl-ship").textContent = `€${shipEur.toFixed(0)} (${shipProfile.transit})`;
    document.getElementById("tbl-total-cost").textContent = `€${hardCostEur.toFixed(0)}`;

    const warn = document.getElementById("res-warning");
    if (totalDimKg > totalActualKg * 1.35) {
      warn.style.display = "block";
      warn.textContent = `Volumetric Alert: Box volume (${totalDimKg.toFixed(1)} kg) is much higher than actual weight (${totalActualKg.toFixed(1)} kg). Fold tighter, ship unstuffed, or switch to EU Road Groupage to save margin.`;
    } else if (profitEur < 60) {
      warn.style.display = "block";
      warn.textContent = `Low Commission Alert: Net profit is €${Math.round(profitEur)}. Consider bundling a minimum order quantity (MOQ) or raising target margin.`;
    } else {
      warn.style.display = "none";
    }
  }

  calcNiche.addEventListener("change", applyNichePreset);
  ["calc-item-name", "calc-qty", "calc-mad", "calc-pack-mad", "calc-weight", "calc-l", "calc-w", "calc-h", "calc-shipping", "calc-margin"]
    .forEach(id => document.getElementById(id).addEventListener("input", recalculate));

  document.getElementById("btn-copy-quote").addEventListener("click", () => {
    if (!lastCalc) return;
    const text = [
      `Hello! Here is your direct Marrakech trade quote from Atlas Craft Radar:`,
      ``,
      `• Item: ${lastCalc.name}`,
      `• Quantity: ${lastCalc.qty}`,
      `• Landed Trade Total (incl. Marrakech QC & insured delivery): €${lastCalc.b2bEur.toLocaleString()} (approx. $${lastCalc.b2bUsd.toLocaleString()} USD)`,
      `• Shipping Method: ${lastCalc.shipLabel} (${lastCalc.transit})`,
      `• Payment Terms: 50% deposit via SWIFT wire to launch production/reserve stock; 50% balance after QC photos & video from Marrakech.`,
      ``,
      `Let me know if you'd like me to issue the official Proforma Invoice!`,
      `— Hassan Tiguidda | Atlas Craft Radar (Marrakech)`
    ].join("\n");
    copyText(text, "Client quote copied!");
  });

  document.getElementById("btn-push-invoice").addEventListener("click", () => {
    if (!lastCalc) return;
    invoiceLines = [
      {
        desc: `${lastCalc.name} — Handcrafted in Marrakech (incl. on-site QC & export packaging)`,
        qty: lastCalc.qty,
        unit: Math.round((lastCalc.b2bEur - lastCalc.shipEur) / lastCalc.qty)
      },
      {
        desc: `Insured International Delivery (${lastCalc.shipLabel})`,
        qty: 1,
        unit: Math.round(lastCalc.shipEur)
      }
    ];
    renderInvoiceEditor();
    renderInvoicePreview();
    switchTab("tab-invoice");
    showToast("Loaded directly into Official Proforma / Invoice!");
  });

  // ---- TAB 2: OFFICIAL INVOICE / PROFORMA ----
  const todayStr = new Date().toISOString().slice(0, 10);
  document.getElementById("inv-date").value = todayStr;

  let invoiceLines = [
    { desc: "Hand-Knotted Beni Ourain Wool Rug (200 × 300 cm) — Marrakech Atelier", qty: 1, unit: 690 },
    { desc: "Insured DHL Express Door-to-Door Delivery (Marrakech → Europe)", qty: 1, unit: 135 }
  ];

  function currencySymbol(code) {
    return code === "EUR" ? "€" : code === "USD" ? "$" : "MAD ";
  }

  function formatMoney(val, code) {
    const n = Number(val || 0).toFixed(2);
    return code === "MAD" ? `${n} MAD` : `${currencySymbol(code)}${n}`;
  }

  function renderInvoiceEditor() {
    const wrap = document.getElementById("inv-lines-editor");
    wrap.innerHTML = "";
    invoiceLines.forEach((line, idx) => {
      const row = document.createElement("div");
      row.style.cssText = "display:grid; grid-template-columns: 1fr 90px 120px 44px; gap:8px; align-items:center;";
      row.innerHTML = `
        <input data-idx="${idx}" data-k="desc" value="${line.desc.replace(/"/g, "&quot;")}" placeholder="Item or commission description" />
        <input data-idx="${idx}" data-k="qty" type="number" min="1" value="${line.qty}" />
        <input data-idx="${idx}" data-k="unit" type="number" step="0.01" value="${line.unit}" />
        <button type="button" class="btn btn-outline btn-sm" data-del="${idx}" title="Remove">×</button>
      `;
      wrap.appendChild(row);
    });

    wrap.querySelectorAll("input").forEach(inp => {
      inp.addEventListener("input", () => {
        const i = Number(inp.dataset.idx);
        const k = inp.dataset.k;
        invoiceLines[i][k] = k === "desc" ? inp.value : parseFloat(inp.value) || 0;
        renderInvoicePreview();
      });
    });

    wrap.querySelectorAll("[data-del]").forEach(btn => {
      btn.addEventListener("click", () => {
        invoiceLines.splice(Number(btn.dataset.del), 1);
        renderInvoiceEditor();
        renderInvoicePreview();
      });
    });
  }

  function renderInvoicePreview() {
    const type = document.getElementById("inv-type").value;
    const lang = document.getElementById("inv-lang").value;
    const curr = document.getElementById("inv-currency").value;
    const depositPct = Math.min(100, Math.max(0, parseFloat(document.getElementById("inv-deposit").value) || 0));

    const titles = {
      en: { proforma: "PROFORMA INVOICE", invoice: "COMMERCIAL EXPORT INVOICE", commission: "COMMISSION STATEMENT" },
      fr: { proforma: "FACTURE PROFORMA / DEVIS", invoice: "FACTURE COMMERCIALE EXPORT", commission: "NOTE DE COMMISSION" }
    };

    document.getElementById("pv-doc-title").textContent = titles[lang][type];
    document.getElementById("pv-ref").textContent = `${lang === "fr" ? "Réf" : "Ref"}: ${document.getElementById("inv-number").value || "ACR-2026-001"}`;
    document.getElementById("pv-date").textContent = `Date: ${document.getElementById("inv-date").value || todayStr}`;
    document.getElementById("pv-billto-label").textContent = lang === "fr" ? "FACTURÉ À / CLIENT" : "BILL TO / CLIENT";
    document.getElementById("pv-client-name").textContent = document.getElementById("inv-client-name").value || (lang === "fr" ? "Nom du Client / Studio" : "Client / Studio Name");
    document.getElementById("pv-client-contact").textContent = document.getElementById("inv-client-contact").value;
    document.getElementById("pv-client-address").textContent = document.getElementById("inv-client-address").value;

    document.getElementById("pv-th-desc").textContent = lang === "fr" ? "Désignation" : "Description";
    document.getElementById("pv-th-qty").textContent = lang === "fr" ? "Qté" : "Qty";
    document.getElementById("pv-th-unit").textContent = lang === "fr" ? "P.U." : "Unit Price";
    document.getElementById("pv-th-total").textContent = lang === "fr" ? "Total" : "Line Total";
    document.getElementById("pv-bank-title").textContent = lang === "fr" ? "COORDONNÉES BANCAIRES (VIREMENT / SWIFT)" : "INTERNATIONAL WIRE / BANK DETAILS";
    document.getElementById("pv-total-label").textContent = lang === "fr" ? "TOTAL NET À PAYER" : "TOTAL NET TO PAY";
    document.getElementById("pv-notes-box").textContent = document.getElementById("inv-notes").value;

    const tbody = document.getElementById("pv-tbody");
    tbody.innerHTML = "";
    let grand = 0;
    invoiceLines.forEach(l => {
      const lt = (l.qty || 0) * (l.unit || 0);
      grand += lt;
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>${l.desc || "—"}</td>
        <td style="text-align:right;">${l.qty || 0}</td>
        <td style="text-align:right;">${formatMoney(l.unit, curr)}</td>
        <td style="text-align:right; font-weight:600;">${formatMoney(lt, curr)}</td>
      `;
      tbody.appendChild(tr);
    });

    document.getElementById("pv-grand-total").textContent = formatMoney(grand, curr);

    const madRow = document.getElementById("pv-mad-equiv-row");
    if (curr === "MAD") {
      madRow.style.display = "none";
    } else {
      madRow.style.display = "table-row";
      const rate = curr === "EUR" ? cfg.fxRates.MAD_PER_EUR : cfg.fxRates.MAD_PER_USD;
      document.getElementById("pv-mad-label").textContent = lang === "fr" ? "Équivalent indicatif en MAD" : "Indicative MAD Equivalent";
      document.getElementById("pv-mad-equiv").textContent = `${Math.round(grand * rate).toLocaleString()} MAD`;
    }

    const depRow = document.getElementById("pv-deposit-row");
    if (depositPct > 0 && depositPct < 100 && type === "proforma") {
      depRow.style.display = "table-row";
      document.getElementById("pv-deposit-label").textContent = lang === "fr" ? `Acompte à la commande (${depositPct}%)` : `Deposit Due Now (${depositPct}%)`;
      document.getElementById("pv-deposit-amt").textContent = formatMoney((grand * depositPct) / 100, curr);
    } else {
      depRow.style.display = "none";
    }
  }

  ["inv-type", "inv-lang", "inv-currency", "inv-number", "inv-date", "inv-deposit", "inv-client-name", "inv-client-contact", "inv-client-address", "inv-notes"]
    .forEach(id => document.getElementById(id).addEventListener("input", renderInvoicePreview));

  document.getElementById("btn-add-line").addEventListener("click", () => {
    invoiceLines.push({ desc: "Custom Moroccan Artisan Piece", qty: 1, unit: 150 });
    renderInvoiceEditor();
    renderInvoicePreview();
  });

  document.getElementById("btn-print-invoice").addEventListener("click", () => window.print());

  // ---- TAB 3: WORKSHOP CATALOG & AI PROMPTS ----
  const defaultCatalog = [
    {
      sku: "ACR-RUG-101",
      title: "Hand-Knotted Beni Ourain Ivory Wool Rug",
      niche: "rugs",
      mad: 2800,
      dims: "200 × 300 cm · 100% Middle Atlas Wool",
      retail: 1090,
      artisan: "Cooperative Atlas — Rahba Kedima",
      wa: "212600000000",
      notes: "Unbleached cream wool, minimalist dark brown diamond lattice, plush high pile"
    },
    {
      sku: "ACR-LIG-102",
      title: "Hand-Pierced Aged Brass Dome Pendant Lamp",
      niche: "lighting",
      mad: 450,
      dims: "40 cm diameter · Solid Marrakech Brass",
      retail: 240,
      artisan: "Atelier Sidi Ghanem Metalwork",
      wa: "212600000000",
      notes: "Warm antique patina, geometric shadows, ready for EU/US E27 socket"
    },
    {
      sku: "ACR-CER-103",
      title: "Tamegroute Emerald Glaze Ceramic Tableware Set (6 pcs)",
      niche: "ceramics",
      mad: 220,
      dims: "4 Dinner Plates + 2 Serving Bowls",
      retail: 175,
      artisan: "Maâlem Tamegroute Studio",
      wa: "212600000000",
      notes: "Signature deep green copper-oxide glaze, organic hand-thrown rim"
    }
  ];

  function loadStore(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  let catalog = loadStore(STORAGE_CAT, defaultCatalog);

  function saveCatalog() {
    localStorage.setItem(STORAGE_CAT, JSON.stringify(catalog));
    renderCatalog();
  }

  function generateAiOutputs(item) {
    const nicheObj = cfg.niches.find(n => n.id === item.niche);
    const nicheName = nicheObj ? nicheObj.name : item.niche;

    const stagingPrompt = [
      `Using the uploaded photo of this authentic Moroccan ${item.title} (${item.dims}), place this exact handcrafted piece naturally inside a sunlit, editorial luxury Mediterranean-Scandinavian living space with warm limewash plaster walls, natural travertine stone, linen sofa, soft afternoon shadows, architectural digest photography style, 35mm lens, ultra-realistic textures. Keep the exact pattern, glaze/wool texture, proportions, and colors of the original artisan product unchanged.`
    ].join("\n");

    const listingText = [
      `=== ETSY / CHAIRISH / SHOPIFY TITLE (EN) ===`,
      `Authentic ${item.title} | Handmade in Marrakech Morocco | ${item.dims} | Direct from Artisan`,
      ``,
      `=== DESCRIPTION (EN) ===`,
      `Handcrafted in ${nicheObj ? nicheObj.origin : "Marrakech, Morocco"}, this one-of-a-kind ${item.title} brings authentic Moroccan warmth and timeless craftsmanship into modern interiors.`,
      `• Dimensions & Specs: ${item.dims}`,
      `• Details: ${item.notes || "Handmade in small batches by master Moroccan artisans."}`,
      `• Quality & Shipping: Personally inspected in our Marrakech studio before insured worldwide DHL Express dispatch (3–6 business days to EU, UK, USA & Canada).`,
      `• Trade & Custom Sizes: Interior designer or boutique buyer? Message us for custom dimensions and wholesale trade pricing.`,
      ``,
      `=== 13 ETSY SEO TAGS ===`,
      `moroccan ${item.niche}, marrakech decor, handmade morocco, ${nicheName.toLowerCase()}, artisan home decor, boho luxury interior, mediterranean home, berber craft, ethical handmade, interior designer find, wabi sabi decor, moroccan atelier, direct from morocco`,
      ``,
      `=== DESCRIPTION COURTE (FR) ===`,
      `Pièce artisanale authentique réalisée à la main à Marrakech (${item.dims}). Contrôlée sur place dans notre atelier avant expédition assurée vers l'Europe, le Royaume-Uni et l'Amérique du Nord. Prix pro / architectes disponible sur demande.`
    ].join("\n");

    document.getElementById("ai-staging-out").value = stagingPrompt;
    document.getElementById("ai-listing-out").value = listingText;
  }

  function renderCatalog() {
    const tbody = document.getElementById("cat-tbody");
    tbody.innerHTML = "";
    catalog.forEach((item, idx) => {
      const waMsg = encodeURIComponent(`Salam ${item.artisan}, wash baqi had l-pièce: ${item.title} (${item.sku}, ${item.dims})? 3ndi client mn barra bgha y-commandiha. Choukran!`);
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td><strong>${item.sku}</strong></td>
        <td><strong>${item.title}</strong><div style="font-size:12px; color:var(--muted);">${item.dims}</div></td>
        <td>${item.artisan}</td>
        <td>${Number(item.mad).toLocaleString()} MAD</td>
        <td><strong>€${item.retail}</strong></td>
        <td style="display:flex; gap:6px; flex-wrap:wrap;">
          <button class="btn btn-emerald btn-sm" data-ai="${idx}">AI Prompts</button>
          <a class="btn btn-outline btn-sm" target="_blank" rel="noopener" href="https://wa.me/${(item.wa || "").replace(/\D/g, "")}?text=${waMsg}">Stock Ping</a>
          <button class="btn btn-outline btn-sm" data-rm="${idx}">×</button>
        </td>
      `;
      tbody.appendChild(tr);
    });

    tbody.querySelectorAll("[data-ai]").forEach(b => {
      b.addEventListener("click", () => {
        generateAiOutputs(catalog[Number(b.dataset.ai)]);
        showToast("Generated free AI room-staging & SEO listing!");
      });
    });

    tbody.querySelectorAll("[data-rm]").forEach(b => {
      b.addEventListener("click", () => {
        catalog.splice(Number(b.dataset.rm), 1);
        saveCatalog();
      });
    });
  }

  document.getElementById("cat-form").addEventListener("submit", e => {
    e.preventDefault();
    const nicheId = document.getElementById("cat-niche").value;
    const prefix = nicheId.slice(0, 3).toUpperCase();
    const item = {
      sku: `ACR-${prefix}-${101 + catalog.length}`,
      title: document.getElementById("cat-title").value.trim(),
      niche: nicheId,
      mad: parseFloat(document.getElementById("cat-mad").value) || 0,
      dims: document.getElementById("cat-dims").value.trim() || "Standard artisan size",
      retail: parseFloat(document.getElementById("cat-retail").value) || 0,
      artisan: document.getElementById("cat-artisan").value.trim(),
      wa: document.getElementById("cat-wa").value.trim(),
      notes: document.getElementById("cat-notes").value.trim()
    };
    catalog.unshift(item);
    saveCatalog();
    generateAiOutputs(item);
    e.target.reset();
    showToast(`Saved ${item.sku} & generated AI prompts!`);
  });

  document.getElementById("copy-staging-btn").addEventListener("click", () =>
    copyText(document.getElementById("ai-staging-out").value, "AI Staging prompt copied!")
  );
  document.getElementById("copy-listing-btn").addEventListener("click", () =>
    copyText(document.getElementById("ai-listing-out").value, "Marketplace SEO listing copied!")
  );

  // ---- TAB 4: B2B CRM & SCRIPTS ----
  const defaultCrm = [
    {
      company: "Atelier Solène Interiors",
      model: "Model 1: Designer/Hotel",
      contact: "Solène",
      city: "Paris, France",
      email: "bonjour@ateliersolene-example.fr",
      stage: "Quote Sent",
      deal: 3400,
      comm: 1050
    },
    {
      company: "Maison Dune Concept Store",
      model: "Model 5: Concept Store",
      contact: "Elena",
      city: "Barcelona, Spain",
      email: "buying@maisondune-example.es",
      stage: "Sample Box Sent",
      deal: 1800,
      comm: 540
    }
  ];

  let crm = loadStore(STORAGE_CRM, defaultCrm);

  function saveCrm() {
    localStorage.setItem(STORAGE_CRM, JSON.stringify(crm));
    renderCrm();
  }

  function renderCrm() {
    const tbody = document.getElementById("crm-tbody");
    tbody.innerHTML = "";
    let totalPipe = 0, totalWon = 0, sampleCount = 0;

    crm.forEach((lead, idx) => {
      if (lead.stage === "Sample Box Sent") sampleCount++;
      if (lead.stage === "Won") totalWon += Number(lead.comm || 0);
      else totalPipe += Number(lead.deal || 0);

      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td><strong>${lead.company}</strong><div style="font-size:12px; color:var(--muted);">${lead.contact} · ${lead.city} · ${lead.email}</div></td>
        <td><span class="badge">${lead.model}</span></td>
        <td>
          <select data-stage="${idx}" style="padding:5px 8px; font-size:12px;">
            ${["New Lead", "Emailed / DM Sent", "Replied", "Sample Box Sent", "Quote Sent", "Won"]
              .map(s => `<option ${lead.stage === s ? "selected" : ""}>${s}</option>`).join("")}
          </select>
        </td>
        <td>€${Number(lead.deal || 0).toLocaleString()}</td>
        <td style="font-weight:700; color:var(--emerald);">€${Number(lead.comm || 0).toLocaleString()}</td>
        <td style="display:flex; gap:6px;">
          <button class="btn btn-outline btn-sm" data-fill-script="${idx}">Draft Email</button>
          <button class="btn btn-outline btn-sm" data-rm-crm="${idx}">×</button>
        </td>
      `;
      tbody.appendChild(tr);
    });

    document.getElementById("crm-stat-total").textContent = crm.length;
    document.getElementById("crm-stat-samples").textContent = sampleCount;
    document.getElementById("crm-stat-pipe").textContent = `€${totalPipe.toLocaleString()}`;
    document.getElementById("crm-stat-won").textContent = `€${totalWon.toLocaleString()}`;

    tbody.querySelectorAll("[data-stage]").forEach(sel => {
      sel.addEventListener("change", () => {
        crm[Number(sel.dataset.stage)].stage = sel.value;
        saveCrm();
      });
    });

    tbody.querySelectorAll("[data-fill-script]").forEach(btn => {
      btn.addEventListener("click", () => {
        const l = crm[Number(btn.dataset.fillScript)];
        document.getElementById("scr-first").value = l.contact || "there";
        document.getElementById("scr-studio").value = l.company;
        document.getElementById("scr-city").value = l.city;
        document.getElementById("scr-type").value = l.model.includes("Model 5") ? "m5_en" : "m1_en";
        updateScript();
        showToast(`Loaded ${l.company} into Outreach Script Studio!`);
      });
    });

    tbody.querySelectorAll("[data-rm-crm]").forEach(btn => {
      btn.addEventListener("click", () => {
        crm.splice(Number(btn.dataset.rmCrm), 1);
        saveCrm();
      });
    });
  }

  document.getElementById("crm-form").addEventListener("submit", e => {
    e.preventDefault();
    crm.unshift({
      company: document.getElementById("crm-company").value.trim(),
      model: document.getElementById("crm-model").value,
      contact: document.getElementById("crm-contact").value.trim() || "Team",
      city: document.getElementById("crm-city").value.trim() || "Europe",
      email: document.getElementById("crm-email").value.trim(),
      stage: document.getElementById("crm-stage").value,
      deal: parseFloat(document.getElementById("crm-deal").value) || 0,
      comm: parseFloat(document.getElementById("crm-comm").value) || 0
    });
    saveCrm();
    e.target.reset();
    showToast("Lead added to B2B pipeline!");
  });

  // Outreach Script Generator
  function updateScript() {
    const type = document.getElementById("scr-type").value;
    const first = document.getElementById("scr-first").value.trim() || "there";
    const studio = document.getElementById("scr-studio").value.trim() || "your studio";
    const city = document.getElementById("scr-city").value.trim() || "Europe";
    const craft = document.getElementById("scr-craft").value.trim();

    const templates = {
      m1_en: `Subject: Direct Marrakech atelier sourcing (${craft}) for ${studio}\n\nHi ${first},\n\nI loved the warm, tactile aesthetic in ${studio}'s recent projects.\n\nI'm based directly on the ground in Marrakech working with master workshops in the Medina and Sidi Ghanem (${craft}). We help interior studios and boutique hotels in ${city} bypass 3x importer markups while keeping full quality control:\n• Custom dimensions & colors woven/crafted to brief\n• On-site Marrakech inspection photos & video before dispatch\n• Insured door-to-door DHL Express & EU road groupage\n\nWould you like our Trade Lookbook or a €59 Marrakech Material Sample Box (100% credited to your first order) for upcoming projects?\n\nBest regards,\nHassan Tiguidda — Atlas Craft Radar (Marrakech)\nWhatsApp: +212 6 32 15 54 30 | https://atlas-craft-export.vercel.app/`,

      m1_fr: `Objet : Sourcing direct ateliers de Marrakech (${craft}) pour ${studio}\n\nBonjour ${first},\n\nJ'admire beaucoup le travail d'architecture intérieure de ${studio} à ${city}.\n\nBasé directement à Marrakech (Médina & Sidi Ghanem), j'accompagne des architectes d'intérieur et hôtels boutique pour sourcer en direct atelier (${craft}) sans les marges d'importateurs (30 % à 50 % d'économie) :\n• Fabrication sur mesure (dimensions et teintes selon votre cahier des charges)\n• Contrôle qualité physique à Marrakech avec photos/vidéos avant expédition\n• Livraison assurée porte-à-porte (DHL Express ou groupage routier Europe)\n\nSouhaitez-vous recevoir notre Lookbook Pro ou notre Coffret Échantillons Matières de Marrakech (59 €, intégralement déduit de votre 1ère commande) ?\n\nBien cordialement,\nHassan Tiguidda — Atlas Craft Radar (Marrakech)\nWhatsApp : +212 6 32 15 54 30 | https://atlas-craft-export.vercel.app/`,

      m5_en: `Subject: Marrakech Material Sample Box for ${studio} (Direct Artisan Wholesale)\n\nHi ${first},\n\n${studio} in ${city} has a great eye for warm, authentic homeware.\n\nI'm based in Marrakech and partner directly with local cooperatives and Sidi Ghanem studios across handmade rugs, Tamegroute ceramics, unstuffed leather poufs, brass lighting, and woven raffia.\n\nInstead of asking you to order blind, we send concept stores a curated Marrakech Material Discovery Box (€59 including Express Air shipping — 100% credited back on your first wholesale order) containing real Zellige tiles, Atlas wool swatches, leather swatches, brass finishes, and our wholesale price sheet.\n\nCan I send you the link to pick your 5 swatches for ${studio}?\n\nWarmly,\nHassan Tiguidda — Atlas Craft Radar (Marrakech)\nWhatsApp: +212 6 32 15 54 30 | https://atlas-craft-export.vercel.app/`,

      m5_fu: `Subject: Did your Marrakech Material Sample Box arrive safely?\n\nHi ${first},\n\nI saw from tracking that your Marrakech Discovery Box arrived at ${studio} a few days ago! Hope you enjoyed feeling the Atlas wool, Zellige glazes, and leather finishes in person.\n\nWhich 1–2 materials stood out most for your upcoming season in ${city}? Remember your €59 sample fee is 100% credited off your opening wholesale order—even for a small mixed test carton.\n\nHappy to jump on a quick 5-minute WhatsApp call or send a custom wholesale quote whenever ready.\n\nBest,\nHassan — Atlas Craft Radar (+212 6 32 15 54 30)`,

      artisan_fr: `Salam Maâlem ${first}, labas 3lik?\n\nAna Hassan men Marrakech (Atlas Craft Radar — Auto-Entrepreneur ICE 1161674000043). Kan-bi3o l-artisanat marocain direct l-architectes d'intérieur, hôtels w boutiques f l'Europe w l'USA.\n\nL-avantage l-lik: ma kat-khelless 0 DH (la frais, la pub). Kat-3tini ghir taman l-gros dyalek b MAD + 3 tsawer + l-dimensions f WhatsApp. Ana kan-tkllef b l-clients b l'anglais/français, l-emballage w DHL. Mlli kat-tba3 chi pièce, kan-ji n-khelless-k cash/virement w n-hezzha directement.\n\nWach n-douz 3ndek had s-simana f ${studio} bach n-chofo ahsan les pièces li n-bdaw bihom?`
    };

    document.getElementById("scr-output").value = templates[type];
  }

  ["scr-type", "scr-craft", "scr-first", "scr-studio", "scr-city"]
    .forEach(id => document.getElementById(id).addEventListener("input", updateScript));

  document.getElementById("scr-copy").addEventListener("click", () =>
    copyText(document.getElementById("scr-output").value, "Outreach script copied!")
  );

  document.getElementById("scr-mailto").addEventListener("click", () => {
    const raw = document.getElementById("scr-output").value;
    const lines = raw.split("\n");
    let subject = "Atlas Craft Radar — Direct Marrakech Sourcing";
    let body = raw;
    if (lines[0].startsWith("Subject:") || lines[0].startsWith("Objet :")) {
      subject = lines[0].replace(/^Subject:\s*|^Objet\s*:\s*/i, "");
      body = lines.slice(2).join("\n");
    }
    window.location.href = `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  });

  // ---- CSV & JSON BACKUPS ----
  function downloadFile(content, filename, mime) {
    const blob = new Blob([content], { type: mime });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    a.click();
    URL.revokeObjectURL(a.href);
  }

  function toCsv(rows) {
    if (!rows.length) return "";
    const keys = Object.keys(rows[0]);
    const esc = v => `"${String(v ?? "").replace(/"/g, '""')}"`;
    return [keys.join(","), ...rows.map(r => keys.map(k => esc(r[k])).join(","))].join("\n");
  }

  document.getElementById("export-cat-csv").addEventListener("click", () =>
    downloadFile(toCsv(catalog), `atlas-craft-catalog-${todayStr}.csv`, "text/csv")
  );
  document.getElementById("export-crm-csv").addEventListener("click", () =>
    downloadFile(toCsv(crm), `atlas-craft-pipeline-${todayStr}.csv`, "text/csv")
  );
  document.getElementById("export-backup-btn").addEventListener("click", () => {
    const backup = { exportedAt: new Date().toISOString(), catalog, crm };
    downloadFile(JSON.stringify(backup, null, 2), `atlas-craft-backup-${todayStr}.json`, "application/json");
    showToast("Full backup downloaded!");
  });

  // Init everything
  recalculate();
  renderInvoiceEditor();
  renderInvoicePreview();
  renderCatalog();
  generateAiOutputs(catalog[0]);
  renderCrm();
  updateScript();
})();
