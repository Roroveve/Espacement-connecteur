/* =====================================================================
   Moteur de résistance des assemblages — FprEN 1995-1-1:2025 (F)
   §11.2 (organe de type tige), §11.3 (assemblage multi-organes), §11.7 (connecteurs)
   ===================================================================== */

const DEG = Math.PI / 180;

/* ---------- kmod — Tableau 5.4 (valeurs simplifiées) ---------- */
const LOAD_DUR = { permanent: 0, longterme: 1, moyenterme: 2, courtterme: 3, instantanee: 4 };
function kmod(sc, duration) {
  const t = {
    "1": [0.60, 0.70, 0.80, 0.90, 1.10],
    "2": [0.60, 0.70, 0.80, 0.90, 1.10],
    "3": [0.55, 0.60, 0.70, 0.80, 1.00],
    "4": [0.50, 0.55, 0.65, 0.70, 0.90],
  }[String(sc)] || [0.60, 0.70, 0.80, 0.90, 1.10];
  return t[LOAD_DUR[duration] ?? 3];
}

/* ---------- γ — Tableau 4.4 (NDP) ---------- */
const GAMMA = { R: 1.30, M1: 1.10, M2: 1.25 };

/* ---------- fy,k / fu,k — Tableau 11.3 ---------- */
const STEELS = {
  pointe:      { label: "Pointe", fu: 600 },
  visNT:       { label: "Vis — acier au carbone non trempé", fu: 450 },
  visT:        { label: "Vis — acier au carbone trempé", fu: 920 },
  visIA:       { label: "Vis — inox austénitique", fu: 540 },
  visIM:       { label: "Vis — inox martensitique", fu: 1240 },
  tigeBois:    { label: "Tige avec filetage pour bois — acier trempé", fu: 640 },
  boulon46:    { label: "Boulon 4.6", fu: 400 },
  boulon56:    { label: "Boulon 5.6", fu: 500 },
  boulon58:    { label: "Boulon 5.8", fu: 500 },
  boulon88:    { label: "Boulon 8.8", fu: 800 },
  nervuree500: { label: "Tige nervurée B500B/C", fu: 575 },
  agrafe:      { label: "Agrafe", fu: 900 },
};

/* ---------- My,k — Tableau 11.7 ---------- */
function Myk(organ, steelKey, d, d1ratio) {
  const fu = STEELS[steelKey]?.fu ?? 600;
  if (organ === "vis" || organ === "tigeBois") {
    let d1 = d * (d1ratio ?? d1Ratio(d));
    return 0.3 * fu * Math.pow(d1, 2.6);
  }
  if (organ === "chevilleBois") return null; // Mu,k géré à part
  return 0.3 * fu * Math.pow(d, 2.6); // pointes, broches, boulons, tiges filetées/nervurées
}
function d1Ratio(d) {
  if (d >= 3.5 && d <= 5) return 0.60;
  if (d > 5 && d <= 10) return 0.65;
  if (d > 10 && d <= 14) return 0.60;
  if (d > 14 && d <= 22) return 0.75;
  return 0.65;
}

/* ---------- Portance locale fh,k — Tableau 11.6 ---------- */
/* Renvoie { fh, formule, calcul } ; mat: clé du matériau ; organ: type d'organe */
function fhk(mat, organ, predrill, d, rho, alphaDeg, betaDeg, th, face) {
  const a = (alphaDeg ?? 0) * DEG, b = (betaDeg ?? 0) * DEG;
  const isNail = organ === "pointeLisse" || organ === "pointeProf" || organ === "agrafe";
  const isScrew = organ === "vis" || organ === "tigeBois";
  const isDowel = organ === "broche" || organ === "boulon" || organ === "tigeNerv";
  const R = (fh, formule, calcul) => ({ fh, formule, calcul });

  const base = 0.082 * rho * Math.pow(d, -0.3);
  const baseP = 0.082 * (1 - 0.01 * d) * rho;
  const fBase = predrill ? "0,082\u00b7(1 \u2212 0,01\u00b7d)\u00b7\u03c1k" : "0,082\u00b7\u03c1k\u00b7d^\u22120,3";
  const vBase = predrill ? `0,082\u00b7(1 \u2212 0,01\u00b7${fr2(d)})\u00b7${rho}` : `0,082\u00b7${rho}\u00b7${fr2(d)}^\u22120,3`;
  const vBaseVal = predrill ? baseP : base;

  if (isNail || (isDowel && d <= 8)) {
    switch (mat) {
      case "SL": case "PL": case "GL":
        return R(predrill ? baseP : base, fBase, vBase);
      case "LVL": {
        const k1 = 1;
        const denom = predrill ? (Math.sin(a) ** 2 + k1 * Math.cos(a) ** 2) : 1;
        const f = predrill ? fBase + " / (sin\u00b2\u03b1 + k1\u00b7cos\u00b2\u03b1)" : fBase;
        const c = predrill ? `${vBase} / (sin\u00b2${alphaDeg}\u00b0 + 1\u00b7cos\u00b2${alphaDeg}\u00b0)` : vBase;
        return R(vBaseVal / denom, f, c);
      }
      case "LVLC": {
        const k1 = d >= 3 ? d / (d - 2) : 3;
        const denom = predrill ? (Math.sin(a) ** 2 + k1 * Math.cos(a) ** 2) : 1;
        return R(vBaseVal / denom, predrill ? fBase + " / (sin\u00b2\u03b1 + k1\u00b7cos\u00b2\u03b1)" : fBase,
                 predrill ? `${vBase} / (sin\u00b2${alphaDeg}\u00b0 + ${fr2(k1)}\u00b7cos\u00b2${alphaDeg}\u00b0)` : vBase);
      }
      case "CLT": {
        const v = face === "champ" ? 20 : 52;
        return R(Math.pow(d, -0.5) * Math.pow(rho / 350, 1.05) * v,
                 `${v}\u00b7d^\u22120,5\u00b7(\u03c1k/350)^1,05`,
                 `${v}\u00b7${fr2(d)}^\u22120,5\u00b7(${rho}/350)^1,05`);
      }
      case "PW":
        return R(predrill ? 0.11 * (1 - 0.01 * d) * rho : 0.11 * rho * Math.pow(d, -0.3),
                 predrill ? "0,11\u00b7(1 \u2212 0,01\u00b7d)\u00b7\u03c1k" : "0,11\u00b7\u03c1k\u00b7d^\u22120,3",
                 predrill ? `0,11\u00b7(1 \u2212 0,01\u00b7${fr2(d)})\u00b7${rho}` : `0,11\u00b7${rho}\u00b7${fr2(d)}^\u22120,3`);
      case "OSB": case "RPB":
        return R(predrill ? 50 * Math.pow(d, -0.6) * Math.pow(th, 0.2) : 65 * Math.pow(d, -0.7) * Math.pow(th, 0.1),
                 predrill ? "50\u00b7d^\u22120,6\u00b7th^0,2" : "65\u00b7d^\u22120,7\u00b7th^0,1",
                 predrill ? `50\u00b7${fr2(d)}^\u22120,6\u00b7${fr2(th)}^0,2` : `65\u00b7${fr2(d)}^\u22120,7\u00b7${fr2(th)}^0,1`);
      case "SB": {
        const v = rho < 150 ? 1.5e-4 : 2.2e-4;
        return R(v * Math.pow(d, -0.75) * rho * rho,
                 `${v === 1.5e-4 ? "1,5" : "2,2"}\u00d710\u207b\u2074\u00b7d^\u22120,75\u00b7\u03c1k\u00b2`,
                 `${v === 1.5e-4 ? "1,5" : "2,2"}\u00d710\u207b\u2074\u00b7${fr2(d)}^\u22120,75\u00b7${rho}\u00b2`);
      }
      case "HB":
        return R(30 * Math.pow(d, -0.3) * Math.pow(th, 0.6), "30\u00b7d^\u22120,3\u00b7th^0,6", `30\u00b7${fr2(d)}^\u22120,3\u00b7${fr2(th)}^0,6`);
      case "GPB": return R(Math.pow(d, -0.6) * 3.9 * Math.pow(th, 0.7), "3,9\u00b7d^\u22120,6\u00b7th^0,7", `3,9\u00b7${fr2(d)}^\u22120,6\u00b7${fr2(th)}^0,7`);
      case "GFB": return R(Math.pow(d, -0.6) * 23 * Math.pow(th, 0.3), "23\u00b7d^\u22120,6\u00b7th^0,3", `23\u00b7${fr2(d)}^\u22120,6\u00b7${fr2(th)}^0,3`);
      case "CPB": return R((75 + 1.9 * d) * Math.pow(d, -0.5) + d / 10, "(75 + 1,9\u00b7d)\u00b7d^\u22120,5 + d/10", `(75 + 1,9\u00b7${fr2(d)})\u00b7${fr2(d)}^\u22120,5 + ${fr2(d)}/10`);
      default: return R(null, "", "");
    }
  }

  if (isScrew) {
    switch (mat) {
      case "SL": case "PL": case "GL": {
        const denom = 2.5 * Math.cos(a) ** 2 + Math.sin(a) ** 2;
        return R((predrill ? baseP : base) / denom,
                 `(${fBase}) / (2,5\u00b7cos\u00b2\u03b1 + sin\u00b2\u03b1)`,
                 `(${vBase}) / (2,5\u00b7cos\u00b2${alphaDeg}\u00b0 + sin\u00b2${alphaDeg}\u00b0)`);
      }
      case "LVL": case "LVLC": {
        const k2 = mat === "LVL" ? 1 : Math.min(d / (d - 2), 3);
        const k90 = 1;
        const denom = (Math.sin(b) ** 2 + k2 * Math.cos(b) ** 2) * (Math.sin(a) ** 2 + 2.5 * Math.cos(a) ** 2);
        return R((predrill ? baseP : base) / denom,
                 `(${fBase}) / [(sin\u00b2\u03b2 + k2\u00b7cos\u00b2\u03b2)\u00b7(2,5\u00b7cos\u00b2\u03b1 + sin\u00b2\u03b1)]`,
                 `(${vBase}) / [(sin\u00b2${betaDeg}\u00b0 + ${fr2(k2)}\u00b7cos\u00b2${betaDeg}\u00b0)\u00b7(2,5\u00b7cos\u00b2${alphaDeg}\u00b0 + sin\u00b2${alphaDeg}\u00b0)]`);
      }
      case "CLT":
        return R(0.057 * Math.pow(rho, 1.12) * Math.pow(d, -0.32) /
               (1.075 * Math.sin(2 * a) ** 2 + Math.cos(2 * a) ** 2 + 0.05 * (alphaDeg / 90)),
               "0,057\u00b7\u03c1k^1,12\u00b7d^\u22120,32 / (1,075\u00b7sin\u00b22\u03b1 + cos\u00b22\u03b1 + 0,05\u00b7\u03b1/90)",
               `0,057\u00b7${rho}^1,12\u00b7${fr2(d)}^\u22120,32 / (1,075\u00b7sin\u00b2${2 * alphaDeg}\u00b0 + cos\u00b2${2 * alphaDeg}\u00b0 + 0,05\u00b7${alphaDeg}/90)`);
      case "PW": case "OSB": case "RPB": case "HB": case "SB": case "GPB": case "GFB": case "CPB": {
        const r = fhk(mat, "pointeProf", predrill, d, rho, 0, 0, th, face);
        return R(r.fh, r.formule + " (r\u00e8gles pointes, Annexe C.3)", r.calcul);
      }
      default: return R(null, "", "");
    }
  }

  if (isDowel) {
    const baseD = 0.082 * (1 - 0.01 * d) * rho;
    const k90 = 1.35 + 0.015 * d;
    switch (mat) {
      case "SL": case "PL": case "GL":
        return R(baseD / (k90 * Math.sin(a) ** 2 + Math.cos(a) ** 2),
                 "0,082\u00b7(1 \u2212 0,01\u00b7d)\u00b7\u03c1k / (k90\u00b7sin\u00b2\u03b1 + cos\u00b2\u03b1)",
                 `0,082\u00b7(1 \u2212 0,01\u00b7${fr2(d)})\u00b7${rho} / (${fr2(k90)}\u00b7sin\u00b2${alphaDeg}\u00b0 + cos\u00b2${alphaDeg}\u00b0)`);
      case "LVL": case "LVLC": {
        const k90l = 1.15 + 0.015 * d;
        const k4 = mat === "LVL" ? d / (d - 2) : 1.4;
        return R(baseD / ((k90l * Math.sin(a) ** 2 + Math.cos(a) ** 2) * (Math.sin(b) ** 2 + k4 * Math.cos(b) ** 2)),
                 "0,082\u00b7(1 \u2212 0,01\u00b7d)\u00b7\u03c1k / [(k90\u00b7sin\u00b2\u03b1 + cos\u00b2\u03b1)\u00b7(sin\u00b2\u03b2 + k4\u00b7cos\u00b2\u03b2)]",
                 `0,082\u00b7(1 \u2212 0,01\u00b7${fr2(d)})\u00b7${rho} / [(${fr2(k90l)}\u00b7sin\u00b2${alphaDeg}\u00b0 + cos\u00b2${alphaDeg}\u00b0)\u00b7(sin\u00b2${betaDeg}\u00b0 + ${fr2(k4)}\u00b7cos\u00b2${betaDeg}\u00b0)]`);
      }
      case "CLT":
        return R(38.5 * (1 - 0.015 * d) / (1.6 * Math.sin(a) ** 2 + Math.cos(a) ** 2),
                 "38,5\u00b7(1 \u2212 0,015\u00b7d) / (1,6\u00b7sin\u00b2\u03b1 + cos\u00b2\u03b1)",
                 `38,5\u00b7(1 \u2212 0,015\u00b7${fr2(d)}) / (1,6\u00b7sin\u00b2${alphaDeg}\u00b0 + cos\u00b2${alphaDeg}\u00b0)`);
      case "PW": case "HB": {
        const r = fhk(mat, "pointeProf", true, d, rho, 0, 0, th, face);
        return R(r.fh, r.formule + " (r\u00e8gles pointes pr\u00e9perc\u00e9es, Annexe D.2)", r.calcul);
      }
      default: return R(null, "", "");
    }
  }
  return R(null, "", "");
}
function fhkInfo(mat, organ, predrill, d, rho, alphaDeg, betaDeg, th, acierExterne) {
  if (mat === "acier") {
    const k = kplt(th, d, acierExterne);
    return { fh: 600 * k, formule: "kplt\u00b7600", calcul: `${fr2(k)}\u00b7600 N/mm\u00b2 (acier, plaque ${acierExterne ? "externe" : "interne"}, t/d = ${fr2(th / d)})`, note: `Acier \u2014 kplt = ${fr2(k)}` };
  }
  const r = fhk(mat, organ, predrill, d, rho, alphaDeg, betaDeg, th, "flat");
  return { ...r, note: null };
}

/* ---------- Effet corde — Tableaux 11.8 / 11.9 ---------- */
const KRP1 = { general: 0.25, profile: 0.40 };
const KRP2 = {
  tige: 0, pointeLisse: 0.15, pointeCarree: 0.25, pointeProf: 0.50,
  vis: 1.00, tigeBois: 1.00, tigeColle: 1.00, agrafeNonRev: 0.15,
};

/* ---------- Modes de rupture Johansen — Formule (11.14) ---------- */
function modesJohansen(fh1, fh2, th1, th2, My, d, doubleShear) {
  const beta = fh2 / fh1;
  const out = {};
  out.a = fh1 * th1 * d;
  out.b = fh2 * th2 * d;
  if (!doubleShear) {
    const r = th2 / th1;
    out.c = fh1 * th1 * d / (1 + beta) *
      (Math.sqrt(beta + 2 * beta ** 2 * (1 + r + r * r) + beta ** 3 * r * r) - beta * (1 + r));
  }
  out.d = 1.05 * fh1 * th1 * d / (2 + beta) *
    (Math.sqrt(2 * beta * (1 + beta) + 4 * beta * (2 + beta) * My / (fh1 * d * th1 * th1)) - beta);
  if (!doubleShear) {
    out.e = 1.05 * fh1 * th2 * d / (1 + 2 * beta) *
      (Math.sqrt(2 * beta ** 2 * (1 + beta) + 4 * beta * (1 + 2 * beta) * My / (fh1 * d * th2 * th2)) - beta);
  }
  out.f = 1.15 * Math.sqrt(2 * beta / (1 + beta)) * Math.sqrt(2 * My * fh1 * d);
  return out;
}

/* ---------- Profondeurs de pénétration minimales — Tableau 11.4 ---------- */
function thReq(fh1, fh2, My, d, doubleShear) {
  const beta = fh2 / fh1;
  return {
    th1req: 1.15 * 2 * Math.sqrt(My / (fh1 * d)) * (Math.sqrt(beta) / Math.sqrt(1 + beta) + 1),
    th2req: doubleShear
      ? 1.15 * 2 * Math.sqrt(My / (fh2 * d)) * (1 / Math.sqrt(1 + beta))
      : 1.15 * 2 * Math.sqrt(My / (fh2 * d)) * (1 / Math.sqrt(1 + beta) + 1),
  };
}

/* ---------- Nombre efficace nef — Tableau 11.10 ---------- */
function nef(n0, a1, d, organ, predrill, stagger) {
  if (organ === "agrafe") return { nef: n0, detail: "Agrafes : nef = n0" };
  const a1eff = stagger ? 2 * a1 : a1;
  if (organ === "pointeLisse" || organ === "pointeProf" || (organ === "vis" && d < 12)) {
    let kef;
    if (predrill && Math.abs(a1eff / d - 4) < 1e-9) kef = 0.5;
    else if (a1eff >= 14 * d) kef = 1;
    else if (a1eff <= 7 * d) kef = 0.7 - (predrill ? 0 : 0);
    else kef = interp(a1eff, [[7 * d, 0.7], [10 * d, 0.85], [14 * d, 1.0]]);
    // a1 = 10d → 0.85 ; a1 = 7d → 0.7 ; avec préperçage a1 = 4d → 0.5
    if (predrill && a1eff < 7 * d) kef = Math.max(0.5, interp(a1eff, [[4 * d, 0.5], [7 * d, 0.7]]));
    return { nef: Math.pow(n0, kef), kef, detail: `kef = ${round2(kef)} (interpolation sur a1 = ${round2(a1eff / d)}·d${stagger ? ", quinconce ≥ 1d → 2·a1" : ""})` };
  }
  // vis d ≥ 12, tiges, boulons
  const nef1 = n0;
  const nef2 = Math.pow(n0, 0.9) * Math.pow(Math.max(a1eff, 0) / (13 * d), 0.25);
  return { nef: Math.min(nef1, nef2), detail: `nef = min(n0 ; n0^0,9·(a1/13d)^0,25) = min(${n0} ; ${round2(nef2)})` };
}
function interp(x, pts) {
  if (x <= pts[0][0]) return pts[0][1];
  if (x >= pts[pts.length - 1][0]) return pts[pts.length - 1][1];
  for (let i = 0; i < pts.length - 1; i++) {
    const [x1, y1] = pts[i], [x2, y2] = pts[i + 1];
    if (x >= x1 && x <= x2) return y1 + (y2 - y1) * (x - x1) / (x2 - x1);
  }
  return pts[pts.length - 1][1];
}

/* ---------- Connecteurs en cisaillement — §11.7 ---------- */
function fv0kAnneaux(dcon, th, t1, t2, a3t, rho, alphaDeg, nbConnecteurs, k4, k5) {
  const k1 = Math.min(1, t1 / (3 * th), t2 / (5 * th));
  let k2 = 1;
  if (Math.abs(alphaDeg) <= 30) {
    const ka = nbConnecteurs === 1 ? 1.25 : 1.0;
    k2 = Math.min(ka, a3t / (2 * dcon));
  }
  const k3 = Math.min(1.75, Math.sqrt(rho / 350));
  const a = k1 * k2 * k3 * k4 * k5 * 35 * Math.pow(dcon, 1.5);
  const b = k1 * k3 * th * 31.5 * dcon;
  return { F: Math.min(a, b), k1, k2, k3, modeA: a, modeB: b };
}
function fv0kCrampons(dcon, th, t1, t2, d, rho, typeC10) {
  const k1 = Math.min(1, t1 / (3 * th), t2 / (5 * th));
  const a3t = Math.max(typeC10 ? 1.5 * dcon : 1.1 * dcon, 7 * d, 80);
  const k2 = Math.min(1, a3t / (typeC10 ? 2.0 * dcon : 1.5 * dcon));
  const k3 = Math.min(1.5, Math.sqrt(rho / 350));
  const F = (typeC10 ? 25 : 18) * k1 * k2 * k3 * Math.pow(dcon, 1.5);
  return { F, k1, k2, k3, a3t };
}

/* ---------- Résistance axiale — §11.2.2 ---------- */
function ftK(steelKey, d, d1ratio) {
  const fu = STEELS[steelKey]?.fu ?? 600;
  const d1 = d * (d1ratio ?? d1Ratio(d));
  const As = Math.PI * d1 * d1 / 4;
  return { Ft: 0.9 * As * fu, As, d1 };
}
function fwk(params) {
  // params: organ, d, lw, rho, epsilonDeg, thetaDeg, predrill, mat, revetu, kscrew, t1
  const { organ, d, lw, rho, mat } = params;
  const eps = (params.epsilonDeg ?? 90) * DEG;
  const th = params.thetaDeg ?? 90;
  if (organ === "vis" || organ === "tigeBois") {
    if (mat === "PW") return lw >= 2.5 * d ? 4.0 : null;
    const kscrew = params.kscrew ?? 8.2;
    const kw = (params.epsilonDeg >= 30) ? 1.0 : 0.3 + 0.7 * (params.epsilonDeg / 30);
    const kmat = (mat === "PL" || mat === "CL") ? Math.min(1 + Math.log(params.np ?? 1) / 12, 1.15) : 1;
    const krho = params.hardwood ? 1.6 : (params.epsilonDeg <= 5 ? 0.7 : 1.1);
    return kscrew * kw * kmat * Math.pow(d, -0.33) * Math.pow(rho / 350, krho);
  }
  if (organ === "pointeProf") {
    if (mat === "SWP") return 0.04 * Math.pow(d, -0.4) * Math.pow(rho, 0.8);
    const r = rho / 350;
    if (params.lw2 >= 8 * d) return 2 * Math.pow(r, 1.25);
    if (params.lw2 >= 6 * d) return 2 * Math.pow(r, 1.25) * (params.lw2 / (2 * d) - 3);
    return null;
  }
  if (organ === "pointeLisse") {
    const r = rho / 350;
    if (params.lw2 >= 12 * d) return 0.78 * r * r;
    if (params.lw2 >= 8 * d) return 0.78 * (params.lw2 / (4 * d) - 2) * r * r;
    return null;
  }
  if (organ === "tigeColle") return 4.0;
  if (organ === "agrafe") {
    const kw2 = params.revetu ? 1.0 : 0.5;
    return kw2 * Math.pow(rho / 350, 2) * (th >= 30 ? 4.9 : 2.45);
  }
  return null;
}
function Fwk(organ, d, lw, fw) {
  if (organ === "agrafe") return 2 * d * lw * fw;
  return Math.PI * d * lw * fw;
}
function Fpullk(params) {
  const { mat, d, dhead, t1, rho, visOuRondelle } = params;
  switch (mat) {
    case "SL": case "PL": case "CL":
      if (visOuRondelle) return 15 * dhead * dhead * Math.pow(rho / 350, 0.8);
      if (t1 <= 72) return 15 * Math.exp(-dhead / 50) * dhead * dhead * Math.pow(rho / 350, 0.8);
      return 2.4 * (params.fc90 ?? 2.5) * dhead * dhead;
    case "LVL": case "LVLC":
      return dhead * dhead * (rho >= 730 ? 7e-5 * rho * rho : 70 - 0.8 * dhead);
    case "PW": return t1 * dhead * 14;
    case "OSB": case "RPB": return t1 * dhead * 12;
    case "SB": return Math.PI * dhead * dhead / 4 * 4e-4 * t1 * Math.pow(Math.min(rho, 300), 1.2);
    default: return null;
  }
}
/* Flambement d'une vis en compression — (11.5) à (11.12) */
function Fck(d, d1, fy, lw, rho, epsilonDeg, encastree) {
  const ch = (0.19 + 0.012 * d) * rho * ((90 + epsilonDeg) / 180);
  const EsIs = 210000 * Math.PI * Math.pow(d1, 4) / 64;
  const Npl = Math.PI * d1 * d1 / 4 * fy;
  const Nki = Math.sqrt(ch * EsIs) * (encastree ? 2 : 1);
  const lam = Math.sqrt(Npl / Nki);
  let kc = 1;
  if (lam > 0.2) {
    const phi = 0.5 * (1 + 0.49 * (lam - 0.2) + lam * lam);
    kc = 1 / (phi + Math.sqrt(phi * phi - lam * lam));
  }
  return { Fc: kc * Npl, ch, Npl, Nki, lam, kc };
}

const fr2 = (x) => { const v = round2(x); return Number.isInteger(v) ? String(v) : String(v).replace(".", ","); };
const fr1 = (x) => { const v = round1(x); return Number.isInteger(v) ? String(v) : String(v).replace(".", ","); };
const round1 = (x) => Math.round(x * 10) / 10;
const round2 = (x) => Math.round(x * 100) / 100;
const round3 = (x) => Math.round(x * 1000) / 1000;
const fmt = (x, n = 1) => (x === null || x === undefined || !isFinite(x)) ? "—" : Number(x).toLocaleString("fr-FR", { maximumFractionDigits: n });

/* ---------- Matériaux (Tableau 5.1) et plaque acier ---------- */
const MATS = {
  SL: "Bois de structure (SL/ST)", PL: "Bois à lamelles parallèles (PL)",
  GL: "Lamellé-collé (GL/GST/BGL)", CL: "Bois à lamelles croisées (CL/CLT)",
  LVL: "LVL/GLVL (grande face, résineux)", LVLC: "LVL-C/GLVL-C (grande face croisée)",
  CLT: "CLT / SWP-C", PW: "Contreplaqué (PW)", OSB: "OSB", RPB: "Panneau de particules résine (RPB)",
  HB: "Fibre dur (HB)", MB: "Fibre mi-dur (MB)", SB: "Fibre tendre (SB)",
  GPB: "Plaque de plâtre (GPB)", GFB: "Plâtre fibré (GFB)", CPB: "Particules ciment (CPB)",
  SWP: "Bois panneauté (SWP)", acier: "Plaque d'acier",
};
function kplt(t, d, externe) {
  if (!externe) return 1.0;
  if (t / d <= 0.5) return 0.5;
  if (t / d > 1.0) return 1.0;
  return 0.5 + (t / d - 0.5);
}

/* ---------- Taux de travail ---------- */
function taux(fEd, fRd) {
  if (!fEd || fEd <= 0 || !fRd || fRd <= 0) return null;
  const pct = fEd / fRd * 100;
  const cls = pct > 100 ? "ko" : pct > 80 ? "warn" : "";
  const txt = pct > 100 ? "Non vérifié" : "Vérifié";
  return { pct, cls, txt };
}
function tauxHTML(libelle, fEd, fRd) {
  const t = taux(fEd, fRd);
  if (!t) return "";
  const w = Math.min(t.pct, 130) / 1.3;
  return `<div class="taux"><div class="libelle"><span>${libelle}</span><b class="${t.cls === "ko" ? "rougeTxt" : ""}">${fmt(t.pct)} % — ${t.txt}</b></div>
    <div class="barre"><div class="remplissage ${t.cls}" style="width:${w}%"></div></div></div>`;
}

/* ---------- Note de calcul ---------- */
function noteSection(titre, ref, lignes) {
  return { titre, ref, lignes };
}
function noteLigne(formule, calcul, resultat, final) {
  return { formule, calcul, resultat, final: !!final };
}
function noteHTML(intro, sections) {
  let h = `<div class="note-intro">${intro}</div>`;
  sections.forEach((s, i) => {
    h += `<div class="nsec"><h3>${i + 1}. ${s.titre}${s.ref ? ` <span class="ref">${s.ref}</span>` : ""}</h3><table>`;
    for (const l of s.lignes) {
      h += `<tr${l.final ? ' class="final"' : ""}><td class="f">${l.formule}</td><td class="c">${l.calcul ?? ""}</td><td class="r">${l.resultat}</td></tr>`;
    }
    h += "</table></div>";
  });
  return h;
}

/* ---------- Schéma SVG de l'assemblage (coupe transversale) ---------- */
function svgAssemblage(couches, d, legendes) {
  const W = 460, H = couches.reduce((s, c) => s + c.ep, 0) + 90;
  let y = 45, parts = "";
  const couleurs = { bois: "#d9b382", panneau: "#e8d9b0", acier: "#9fb3c8" };
  for (const c of couches) {
    const coul = couleurs[c.type] || couleurs.bois;
    parts += `<rect x="60" y="${y}" width="340" height="${c.ep}" fill="${coul}" stroke="#7a6a52" stroke-width="1.5" rx="2"/>
      <text x="230" y="${y + c.ep / 2 + 4}" text-anchor="middle" font-size="12" fill="#3c2f1e" font-family="Segoe UI">${c.nom}${c.ep ? ` — ${c.ep} mm` : ""}</text>`;
    y += c.ep;
    if (y < H - 45) parts += `<line x1="60" y1="${y}" x2="400" y2="${y}" stroke="#5c3a1a" stroke-width="0.8" stroke-dasharray="4 3"/>`;
  }
  const yMilieu = 45 + couches.slice(0, -1).reduce((s, c) => s + c.ep, 0) + (couches.length > 1 ? couches[couches.length - 1].ep / 2 : 0);
  const xd = 230;
  parts += `<line x1="${xd - 110}" y1="${yMilieu}" x2="${xd + 110}" y2="${yMilieu}" stroke="#1a56a0" stroke-width="${Math.max(2, d / 3)}"/>
    <circle cx="${xd - 110}" cy="${yMilieu}" r="${Math.max(4, d / 2)}" fill="#1a56a0"/>
    <circle cx="${xd + 110}" cy="${yMilieu}" r="${Math.max(4, d / 2)}" fill="#1a56a0"/>`;
  parts += `<g transform="translate(${xd + 150},${yMilieu})"><line x1="0" y1="0" x2="34" y2="0" stroke="#c5221f" stroke-width="2.5" marker-end="url(#fleche)"/>
    <text x="8" y="-8" font-size="12" fill="#c5221f" font-family="Segoe UI" font-weight="600">Fv,Ed</text></g>
    <defs><marker id="fleche" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0,0 L6,3 L0,6 Z" fill="#c5221f"/></marker></defs>`;
  if (legendes) parts += `<text x="60" y="22" font-size="12" fill="#5f6368" font-family="Segoe UI">${legendes}</text>`;
  return `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">${parts}</svg>`;
}
