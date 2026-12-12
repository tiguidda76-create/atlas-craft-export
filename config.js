// Atlas Craft Radar — Shared Legal, Craft Niche & Pricing Configuration
// 100% Zero-DH Local/Static Architecture

window.ACR_CONFIG = {
  brand: {
    name: "Atlas Craft Radar",
    tagline: "Direct Marrakech Atelier Sourcing for Interior Designers, Boutique Hotels & Concept Stores",
    website: "https://atlas-craft-export.vercel.app/",
    city: "Marrakech, Morocco"
  },
  legal: {
    status: "AUTO-ENTREPRENEUR",
    fullName: "HASSAN TIGUIDDA",
    address: "Les portes de Marrakech Zone 16 imm 118 app 03, Marrakech, Maroc",
    ice: "1161674000043",
    vatNoteFr: "Montant en dirhams exonéré de la TVA¹ — ¹ Art. 91 - II - 1° du Code Général des Impôts.",
    vatNoteEn: "VAT-exempt under Moroccan Auto-Entrepreneur regime (Art. 91 - II - 1° CGI).",
    phoneDisplay: "+212 6 32 15 54 30",
    phoneRaw: "212632155430",
    email: "tiguidda76@gmail.com",
    rib: "007450001399370030009822",
    swift: "BCMAMAMC",
    bankName: "Attijariwafa Bank (Morocco)"
  },
  fxRates: {
    MAD_PER_EUR: 10.85,
    MAD_PER_USD: 10.05
  },
  shippingProfiles: {
    eu_groupage: {
      label: "Europe — Road Groupage (Marrakech → FR/ES/BE/DE)",
      baseEur: 35,
      perKgEur: 4.5,
      transit: "7–12 days (ideal for heavy/wholesale/Zellige)"
    },
    eu_dhl: {
      label: "Europe — DHL/FedEx Express Business",
      baseEur: 28,
      perKgEur: 9.5,
      transit: "3–5 days door-to-door"
    },
    uk_dhl: {
      label: "United Kingdom — DHL/FedEx Express",
      baseEur: 32,
      perKgEur: 10.5,
      transit: "3–5 days door-to-door"
    },
    us_dhl: {
      label: "USA & Canada — DHL/FedEx Express",
      baseEur: 38,
      perKgEur: 13.5,
      transit: "4–6 days door-to-door"
    },
    gcc_dhl: {
      label: "UAE / Saudi / Qatar — Express Air",
      baseEur: 34,
      perKgEur: 11.5,
      transit: "4–6 days door-to-door"
    }
  },
  niches: [
    {
      id: "rugs",
      name: "Hand-Knotted Berber Rugs",
      subtypes: "Beni Ourain, Azilal, Boucherouite, Kilim, Custom Atlas Weaves",
      tier: "Tier 1 · Express Air Ready",
      moq: "1 piece (custom sizes available)",
      leadTime: "In-stock 3–5d / Custom 4–6 wks",
      tradeRange: "€320 – €1,400",
      sampleItem: "3 Hand-Spun Atlas Wool Tufts & Weave Card",
      defaultWeightKg: 11,
      defaultDims: [55, 45, 22],
      defaultMadCost: 2800,
      origin: "Middle Atlas & Marrakech Medina"
    },
    {
      id: "lighting",
      name: "Pierced Brass & Copper Lighting",
      subtypes: "Pendant Lamps, Wall Sconces, Floor Lanterns, Custom Hotel Fixtures",
      tier: "Tier 1 · Express Air Ready",
      moq: "2 pieces / Custom project quotes",
      leadTime: "7–14 days",
      tradeRange: "€75 – €380",
      sampleItem: "2 Hand-Finished Brass & Aged Copper Discs",
      defaultWeightKg: 3.5,
      defaultDims: [40, 40, 42],
      defaultMadCost: 450,
      origin: "Marrakech Medina & Sidi Ghanem"
    },
    {
      id: "leather",
      name: "Vegetable-Tanned Leather Goods",
      subtypes: "Unstuffed Ottoman Poufs, Weekender Bags, Woven Slides, Cushion Covers",
      tier: "Tier 1 · Flat-Pack Express",
      moq: "5 pieces (mixed colors)",
      leadTime: "5–10 days",
      tradeRange: "€28 – €95",
      sampleItem: "4 Vegetable-Tanned Leather Color Swatches",
      defaultWeightKg: 1.4,
      defaultDims: [32, 26, 8],
      defaultMadCost: 180,
      origin: "Marrakech Tanneries & Medina"
    },
    {
      id: "textiles",
      name: "Sabra Silk, Handira & Berber Linens",
      subtypes: "Cactus Silk Pillows, Pom-Pom Blankets, Embroidered Table Linens",
      tier: "Tier 1 · Lightweight Air",
      moq: "10 pieces (assorted)",
      leadTime: "5–10 days",
      tradeRange: "€18 – €110",
      sampleItem: "3 Sabra & Hand-Loomed Cotton Fabric Swatches",
      defaultWeightKg: 0.6,
      defaultDims: [30, 25, 6],
      defaultMadCost: 110,
      origin: "Marrakech & Atlas Cooperatives"
    },
    {
      id: "ceramics",
      name: "Tamegroute & Fez Artisan Ceramics",
      subtypes: "Emerald Green Glaze Tableware, Candle Holders, Urns, Hand-Painted Bowls",
      tier: "Tier 2 · Double-Boxed Sets / Wholesale",
      moq: "12 pieces or curated 6-piece sets",
      leadTime: "7–14 days",
      tradeRange: "€90 – €450 / set",
      sampleItem: "1 Mini Tamegroute Green Glaze Sample Cup",
      defaultWeightKg: 5.5,
      defaultDims: [38, 38, 28],
      defaultMadCost: 220,
      origin: "Tamegroute, Safi & Marrakech Studios"
    },
    {
      id: "zellige",
      name: "Handmade Zellige & Bejmat Tiles",
      subtypes: "10x10cm Glazed Zellige, Terracotta Bejmat, Mosaic Fountains & Tables",
      tier: "Tier 3 · B2B Freight & Sample Box First",
      moq: "10 m² (or 1 custom mosaic table)",
      leadTime: "2–4 weeks",
      tradeRange: "€75 – €130 / m² landed EU",
      sampleItem: "4 Authentic Glazed Zellige Color Tiles (5×5cm)",
      defaultWeightKg: 21,
      defaultDims: [35, 35, 18],
      defaultMadCost: 300,
      origin: "Fez Maâlems & Marrakech Sidi Ghanem"
    },
    {
      id: "raffia",
      name: "Woven Raffia, Palm & Thuya Wood",
      subtypes: "Wall Hangings, Lampshades, Market Totes, Carved Essaouira Thuya Boxes",
      tier: "Tier 2 · Nested Wholesale Cartons",
      moq: "10 pieces",
      leadTime: "7–12 days",
      tradeRange: "€16 – €85",
      sampleItem: "Woven Palm/Raffia Braid & Thuya Wood Chip",
      defaultWeightKg: 2.2,
      defaultDims: [40, 35, 25],
      defaultMadCost: 140,
      origin: "Marrakech, Ourika & Essaouira"
    }
  ]
};
