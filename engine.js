/* =====================================================================
   Règles d'espacement extraites de FprEN 1995-1-1:2025 (F), §11.4
   Tableaux 11.16 à 11.22, Figure 11.21
   Chaque entrée = multiples du diamètre d (ou de dcon pour les connecteurs)
   [a1, a2, a3t, a3c, a4t, a4c]
   ===================================================================== */

const MAT = {
  // Groupe "bois massif / panneaux couverts par le Tableau 11.16"
  SL:  { label: "Bois de structure (SL / ST)", table: "T11.16", density: true },
  PL:  { label: "Bois à lamelles parallèles (PL)", table: "T11.16", density: true },
  GL:  { label: "Bois lamellé-collé (GL / GST / BGL)", table: "T11.16", density: true,
         note: "GL/GST/BGL ne figurent pas explicitement dans le titre du Tableau 11.16 ; les règles SL/PL sont appliquées par usage courant — à confirmer avec l'Annexe Nationale." },
  PW:  { label: "Contreplaqué (PW)", table: "T11.16", density: false, panel: true },
  OSB: { label: "OSB", table: "T11.16", density: false, panel: true },
  HB:  { label: "Panneau de fibres dur (HB)", table: "T11.16", density: false, panel: true },
  MB:  { label: "Panneau de fibres mi-dur (MB)", table: "T11.16", density: false, panel: true },
  MDF: { label: "MDF", table: "T11.16", density: false, panel: true },
  RPB: { label: "Panneau de particules liées à la résine (RPB)", table: "T11.16", density: false, panel: true },
  CPB: { label: "Panneau de particules liées au ciment (CPB)", table: "T11.16", density: false, panel: true },
  SB:  { label: "Panneau de fibres tendre (SB)", table: "T11.20", density: false, panel: true },
  GPB: { label: "Plaque de plâtre (GPB)", table: "T11.20", density: false, panel: true },
  GFB: { label: "Plaque de plâtre fibrée (GFB)", table: "T11.20", density: false, panel: true },
  CLT: { label: "CLT / SWP-C", table: "T11.19", density: false, clt: true },
  LVL: { label: "LVL / GLVL", table: "T11.17", density: false, lvl: true },
};

const ORGANS = {
  pointe:    { label: "Pointe" },
  vis:       { label: "Vis" },
  tigeFilet: { label: "Tige avec filetage pour bois" },
  broche:    { label: "Broche" },
  boulon:    { label: "Boulon" },
  tigeColle: { label: "Tige collée" },
  agrafe:    { label: "Jambes d'agrafe" },
  anneau:    { label: "Anneau fendu / plaque de cisaillement (dcon)" },
  crampon:   { label: "Crampon (connecteur à dents, dcon)" },
};

/* ---- Tableau 11.16 : SL, PL, PW, OSB, HB, MB, MDF, RPB, CPB ---- */
function table1116(organ, predrill, rho) {
  const M = (a) => a.map((x) => x * D());
  if (organ === "anneau" || organ === "crampon") {
    const k = organ === "anneau" ? [2, 3, 1.5, 2, 0.6, 0.6] : [1.5, 1.2, 2.0, 2.0, 0.8, 0.6];
    return { mult: k, unit: "dcon" };
  }
  if (!predrill) {
    if (organ === "agrafe") {
      return { mult: [15, 5, 15, 10, 7, 5], unit: "d", cond: "ρk ≤ 500 kg/m³ (jambes d'agrafe)" };
    }
    if (!isFinite(rho)) rho = 350;
    if (rho <= 430) return { mult: [10, 5, 15, 10, 7, 5], unit: "d", cond: "ρk ≤ 430 kg/m³" };
    if (rho <= 500) return { mult: [15, 7, 20, 15, 12, 7], unit: "d", cond: "430 < ρk ≤ 500 kg/m³" };
    return { mult: [15, 7, 20, 15, 12, 7], unit: "d", cond: "ρk > 500 kg/m³ : hors domaine du Tableau 11.16", warn: true };
  }
  // avec préperçage
  if (organ === "boulon") return { mult: [5, 4, "max(7d;80mm)", 4, 4, 3], unit: "d" };
  if (organ === "broche" || organ === "tigeColle") return { mult: [5, 3, "max(7d;80mm)", 4, 4, 3], unit: "d" };
  return { mult: [5, 4, 12, 7, 7, 3], unit: "d" }; // pointes, vis, tiges filetées
}

/* ---- Tableau 11.17 : LVL/GLVL, pointes, vis, agrafes d ≤ 12 mm ---- */
function table1117(organ, predrill, d, face, pen10d) {
  if (organ === "agrafe") {
    // LVL/GLVL, jambes d'agrafe : règles vis/pointes appliquées, version "d<5" conservatrice
    return predrill ? { mult: [5, 4, 12, 7, 5, 3], unit: "d" }
                    : { mult: [15, 7, 20, 15, 9, 7], unit: "d", note: "Agrafes : rangée 'LVL et GLVL (chant)' appliquée à défaut de rangée dédiée." };
  }
  if (!predrill) {
    if (face === "champ") {
      return d >= 5 ? { mult: [15, 7, 20, 15, 12, 7], unit: "d" }
                    : { mult: [15, 7, 20, 15, 9, 7], unit: "d" };
    }
    if (face === "cross") {
      if (pen10d) return { mult: [7, 5, 7, 5, 7, 3], unit: "d", cond: "LVL-C/GLVL-C grande face, pénétration ≥ 10d" };
      return { mult: [12, 5, 15, 10, 10, 5], unit: "d", cond: "Pénétration < 10d : règles des grandes faces LVL/GLVL appliquées" };
    }
    return d >= 5 ? { mult: [12, 5, 15, 10, 10, 5], unit: "d" }
                  : { mult: [10, 5, 15, 10, 7, 5], unit: "d" };
  }
  if (d >= 5) return { mult: [5, 4, 12, 7, 7, 3], unit: "d" };
  const base = { mult: [5, 4, 12, 7, 5, 3], unit: "d" };
  if (face === "cross" && pen10d) {
    base.mult = [5, 4, 7, 5, 5, 3];
    base.cond = "LVL-C/GLVL-C grande face, pénétration ≥ 10d (notes b et c du Tableau 11.17)";
  }
  return base;
}

/* ---- Tableau 11.18 : LVL/GLVL, vis/tiges d > 12, broches/boulons/tiges collées 6–30 mm ---- */
function table1118(organ, d, face) {
  if (organ === "broche" || organ === "boulon" || organ === "tigeColle") {
    return face === "cross"
      ? { mult: [4, 3, "max(4d;60mm)", 4, 4, 3], unit: "d", cond: "LVL-C/GLVL-C grande face" }
      : { mult: [7, 3, "max(7d;105mm)", "max(7d;60mm)", 4, 3], unit: "d", cond: "LVL/GLVL (chant)" };
  }
  // vis et tiges avec filetage pour bois, d > 12 mm (préperçage)
  return face === "cross"
    ? { mult: [4, 4, "max(4d;60mm)", 4, 4, 3], unit: "d", cond: "LVL-C/GLVL-C grande face, d > 12 mm" }
    : { mult: [7, 4, "max(7d;105mm)", 7, 4, 3], unit: "d", cond: "LVL-P/GLVL-P (chant) et LVL-C/GLVL-C, d > 12 mm" };
}

/* ---- Tableau 11.19 : CLT et SWP-C ---- */
function table1119(organ, face) {
  const gf = face !== "champ";
  switch (organ) {
    case "pointe":
      return gf ? { mult: [5, 3, 10, 6, 7, 3], unit: "d" }
                : { mult: [10, 3, 12, 7, 5, 5], unit: "d" };
    case "agrafe":
      if (gf) return { mult: [15, 5, 15, 10, 7, 5], unit: "d", cond: "Rangée spécifique 'Jambes d'agrafe' (grande face)" };
      return { mult: [10, 3, 12, 7, 5, 5], unit: "d", cond: "Chant : rangée 'Pointes et jambes d'agrafe' appliquée" };
    case "boulon":
      return { mult: [5, 4, 5, 4, 3, 3], unit: "d" };
    case "broche":
      return { mult: [5, 3, 5, 4, 3, 3], unit: "d" };
    default: // vis, tiges filetées, tiges collées
      return gf ? { mult: [4, 2.5, 6, 6, 6, 2.5], unit: "d" }
                : { mult: [10, 3, 12, 7, 5, 5], unit: "d" };
  }
}

/* ---- Tableau 11.20 : agrafes et pointes (sans préperçage) dans PW…CPB, SB, GPB, GFB ---- */
function table1120(mat, organ, theta, sbElement) {
  if (organ === "agrafe") {
    if (mat === "SB") return { mult: [15, 5, 15, 10, 7, 5], unit: "d", cond: "SB — jambes d'agrafe" };
    if (mat === "GPB" || mat === "GFB") {
      const a4t = mat === "GPB" ? 10 : 7;
      const a4c = mat === "GPB" ? 7 : 5;
      return {
        mult: [15, 5, 15, 10, a4t, a4c],
        unit: "d",
        cond: `${mat} (t1 ≥ 12,5 mm) : a4 spécifique au Tableau 11.20 ; a1, a2, a3 du Tableau 11.16 (élément 2, note b) ; a4 s'applique dans toutes les directions (pas de fil, note c)`,
      };
    }
    const t = theta >= 30;
    return {
      mult: [15, 5, 7, t ? 3 : 4, 7, t ? 3 : 4],
      unit: "d",
      cond: `θ ${t ? "≥ 30°" : "< 30°"} (Tableau 11.20) : a3 et a4 spécifiques ; a1 et a2 du Tableau 11.16 (élément 2, note b)`,
    };
  }
  // pointes
  if (mat === "SB") {
    if (sbElement === "1") return { mult: [15, 15, 15, 15, 15, 15], unit: "d", cond: "SB en tant qu'élément 1" };
    return { mult: [25, 15, 15, 15, 15, 15], unit: "d", cond: "SB en tant qu'élément 2" };
  }
  if (mat === "GPB" || mat === "GFB") {
    const a4t = mat === "GPB" ? 10 : 7;
    const a4c = mat === "GPB" ? 7 : 5;
    return {
      mult: [10, 5, 15, 10, a4t, a4c],
      unit: "d",
      cond: `${mat} (t1 ≥ 12,5 mm) : a4 spécifique au Tableau 11.20 ; a1, a2, a3 du Tableau 11.16 (élément 2, note b) ; a4 s'applique dans toutes les directions (pas de fil, note c)`,
    };
  }
  return table1116("pointe", false, 350); // PW…CPB : Tableau 11.16, sans préperçage
}

/* ---- Tableau 11.22 : organes inclinés chargés axialement ---- */
function table1122(organ, predrill, d, face, mat, epsilon) {
  const softwood = ["SL", "PL", "GL", "CLT"].includes(mat) || MAT[mat].panel;
  if (!predrill && d <= 6) {
    if (face === "champ" && MAT[mat].lvl) return { mult: [10, 5, 12, 4], unit: "d", labels: ["a1,ct", "a2,ct", "a3,ct", "a4,ct"], cond: "LVL/GLVL (chant), sans préperçage, d1 ≤ 6 mm" };
    return { mult: [7, 5, 10, 4], unit: "d", labels: ["a1,ct", "a2,ct", "a3,ct", "a4,ct"], cond: "Grande face SL, PL, CL, PW, OSB, WFB, WPB, LVL/GLVL, sans préperçage, d1 ≤ 6 mm" };
  }
  const crossProd = (organ === "tigeColle")
    ? [4, 4, "10d (2,5d)", "4d (2,5d)"]
    : [5, 2.5, "10d (4d)", 2];
  if (predrill && d > 6 && epsilon >= 5) {
    if (MAT[mat].lvl) return { mult: [7, 5, 10, 4], unit: "d", labels: ["a1,ct", "a2,ct", "a3,ct", "a4,ct"], cond: "LVL/GLVL (chant et grande face), prépercé, 0° ≤ ε ≤ 90°" };
    return {
      mult: crossProd, unit: "d", labels: ["a1,ct", "a2,ct", "a3,ct", "a4,ct"],
      cond: `${organ === "tigeColle" ? "Tiges collées" : "Vis/tiges filetées"} dans ST/PL, prépercé, 5° ≤ ε ≤ 90° ; condition a1·a2 ≥ 25d²`,
      extraCheck: "a1a2",
    };
  }
  // préperçage, 0° ≤ ε < 5° (quasi-parallèle au fil)
  const row = (organ === "tigeColle") ? [5, 5, 10, 4] : [5, 2.5, 10, 4];
  return {
    mult: row, unit: "d",
    labels: ["a1", "a2", "a3,ct", "a4,t (a4,c)"],
    cond: "Prépercé, 0° ≤ ε < 5° ; a4,c = 2,5d si le chargement hors plan est exclu ; condition a1·a2 ≥ 25d²",
    extraCheck: "a1a2",
  };
}

/* ---- Dispatch ---- */
let D = () => 12; // diamètre courant, réassigné par l'UI

function computeSpacings(inputs) {
  D = () => inputs.dcon && (inputs.organ === "anneau" || inputs.organ === "crampon") ? inputs.dcon : inputs.d;
  const { organ, mat, predrill, rho, d, face, theta, sbElement, load, epsilon, pen10d, assembly } = inputs;
  const m = MAT[mat];
  let res;

  if (load === "axial") {
    res = table1122(organ, predrill, d, face, mat, epsilon);
  } else if (m.lvl) {
    if (organ === "broche" || organ === "boulon" || organ === "tigeColle" || (["vis", "tigeFilet"].includes(organ) && d > 12)) {
      res = table1118(organ, d, face);
    } else if (d <= 12) {
      res = table1117(organ, predrill, d, face, pen10d);
    } else {
      return { error: "Tableau 11.17 limité à d ≤ 12 mm ; Tableau 11.18 limité aux vis/tiges d > 12 mm et broches/boulons/tiges collées 6 ≤ d ≤ 30 mm. Cas non couvert." };
    }
  } else if (m.clt) {
    res = table1119(organ, face);
  } else if (organ === "agrafe" && (m.panel || ["GPB", "GFB"].includes(mat))) {
    res = table1120(mat, organ, theta, sbElement);
  } else if (m.table === "T11.20" && organ === "pointe") {
    res = table1120(mat, organ, theta, sbElement);
  } else if (["GPB", "GFB"].includes(mat) && organ !== "pointe" && organ !== "agrafe") {
    return { error: "Le Tableau 11.20 (GPB/GFB) ne couvre que les pointes (sans préperçage) et les jambes d'agrafe. Espacements pour autres organes : non couverts par §11.4." };
  } else {
    res = table1116(organ, predrill, m.density ? rho : 350);
  }

  // Coefficients 11.4.2(5) et (6) — pointes/vis d1 ≤ 6 mm
  let coef = 1, coefNote = null;
  if (!res.unit || res.unit === "d") {
    if (assembly === "metal" && ["pointe", "vis"].includes(organ) && d <= 6 && ["SL", "PL", "GL"].includes(mat)) {
      coef = 0.7; coefNote = "11.4.2(5) : assemblage bois-métal, pointes/vis d1 ≤ 6 mm dans SL/PL → coefficient 0,7 sur les espacements du Tableau 11.16.";
    } else if (assembly === "panel" && ["pointe", "vis"].includes(organ) && d <= 6 &&
               ["PW", "OSB", "HB", "MB", "MDF", "RPB", "CPB"].includes(mat)) {
      coef = 0.85; coefNote = "11.4.2(6) : assemblage bois-panneau, pointes/vis d1 ≤ 6 mm → coefficient 0,85 sur les espacements du Tableau 11.16.";
    }
  }

  const labels = res.labels || ["a1,min", "a2,min", "a3,t,min", "a3,c,min", "a4,t,min", "a4,c,min"];
  const names = ["a1 (parallèle au fil)", "a2 (perpendiculaire au fil)", "a3,t (extrémité chargée)", "a3,c (extrémité non chargée)", "a4,t (rive chargée)", "a4,c (rive non chargée)"];
  const factor = res.unit === "dcon" ? inputs.dcon : inputs.d;

  const values = labels.map((lbl, i) => {
    const raw = res.mult[i];
    if (raw === null || raw === undefined) return { name: names[i], label: lbl, raw: "—", mm: null, note: "Valeur à prendre du tableau de l'élément applicable (voir conditions)." };
    if (typeof raw === "string") {
      const mm = evalExpr(raw, factor);
      return { name: names[i], label: lbl, raw: raw.replace("d", "·d"), mm, note: null };
    }
    const mult = coef !== 1 ? raw * coef : raw;
    const mm = round1(mult * factor);
    const rawTxt = coef !== 1 ? `${round2(raw)}·d × ${coef}` : `${fmtNum(raw)}${res.unit === "dcon" ? "·dcon" : "·d"}`;
    return { name: names[i], label: lbl, raw: rawTxt, mm, note: null };
  });

  return { ...res, values, coef, coefNote, tableRef: tableRefFor(inputs) };
}

function tableRefFor({ organ, mat, load, predrill, d }) {
  const m = MAT[mat];
  if (load === "axial") return "Tableau 11.22 et Figure 11.25 (§11.4.4)";
  if (m.lvl) return (["broche", "boulon", "tigeColle"].includes(organ) || d > 12) ? "Tableau 11.18 (§11.4.2(1))" : "Tableau 11.17 (§11.4.2(1))";
  if (m.clt) return "Tableau 11.19 (§11.4.2(1))";
  if (["SB", "GPB", "GFB"].includes(mat)) return "Tableau 11.20 (§11.4.2(1))";
  return "Tableau 11.16 (§11.4.2(1))";
}

function evalExpr(raw, d) {
  const m = raw.match(/max\s*\(\s*([\d.,]+)\s*d\s*;\s*([\d.,]+)\s*mm\s*\)/i);
  if (m) return round1(Math.max(parseFloat(m[1].replace(",", ".")) * d, parseFloat(m[2].replace(",", "."))));
  const s = raw.match(/([\d.,]+)\s*d/i);
  if (s) return round1(parseFloat(s[1].replace(",", ".")) * d);
  return null;
}
const round1 = (x) => Math.round(x * 10) / 10;
const round2 = (x) => Math.round(x * 100) / 100;
const fmtNum = (x) => String(x).replace(".", ",");

/* ---- Quinconce : Formule (11.34) ---- */
function checkStagger(a1min, a2min, a1s, a2s) {
  const r1 = a1s / a1min, r2 = a2s / a2min;
  const val = r1 * r1 + r2 * r2;
  return {
    val: round2(val),
    ok: val >= 1 && r1 <= 1 && r2 <= 1,
    formula: "(a1,min,s / a1,min)² + (a2,min,s / a2,min)² ≥ 1  —  avec chaque rapport ≤ 1 (Formules 11.34 et 11.35)",
  };
}

/* ---- Espacements maximaux : §11.4.5 ---- */
function maxSpacings(inputs) {
  const d = inputs.d;
  const out = [];
  if (["pointe", "vis", "agrafe"].includes(inputs.organ) && inputs.assembly === "wood") {
    out.push({ name: "a1,max (parallèle au fil)", mm: round1(40 * d), ref: "§11.4.5(1)" });
    out.push({ name: "a2,max (perpendiculaire au fil)", mm: round1(20 * d), ref: "§11.4.5(1)" });
  }
  if (inputs.mat === "CLT") {
    out.push({ name: "amax CLT–CLT / CLT–GL", mm: 500, ref: "§11.4.5(3)" });
    out.push({ name: "amax acier–CLT", mm: 750, ref: "§11.4.5(3)" });
    out.push({ name: "amax équerres", mm: 1250, ref: "§11.4.5(3)" });
    out.push({ name: "amax panneau rainuré", mm: 150, ref: "§11.4.5(3)" });
  }
  return out;
}
