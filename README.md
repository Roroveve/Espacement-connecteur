# Applications « Connecteurs — Eurocode 5 » — FprEN 1995-1-1:2025

Deux applications web autonomes (HTML/CSS/JS, aucune dépendance) basées sur
*prNF EN 1995-1-1:2025 (F)* :

1. **Espacements des connecteurs** (§11.4) — racine du dépôt.
2. **Résistance des assemblages** (§11.2, 11.3, 11.7) — dossier `resistance/`.

---

## 1. Espacements des connecteurs (§11.4)

Application web autonome (HTML/CSS/JS, aucune dépendance) qui détermine les espacements
et distances de rive et d'extrémité **minimaux et maximaux** des organes d'assemblage
selon le **type d'organe** et le **matériau**, d'après le document joint
*prNF EN 1995-1-1:2025 (F)*, §11.4.

## Utilisation

Ouvrir `index.html` dans un navigateur. Deux fichiers :

- `index.html` — interface (sélection de l'organe, du matériau, diamètre, préperçage, chargement…)
- `engine.js` — règles de calcul issues des Tableaux 11.16 à 11.22

## Fonctionnalités

- 9 types d'organes : pointes, vis, tiges avec filetage pour bois, broches, boulons,
  tiges collées, jambes d'agrafe, anneaux fendus / plaques de cisaillement, crampons.
- Matériaux du Tableau 5.1 : SL/ST, PL, GL/GST/BGL, panneaux (PW, OSB, HB, MB, MDF,
  RPB, CPB, SB), plaques de plâtre (GPB, GFB), CLT/SWP-C, LVL/GLVL (grande face / chant /
  placages croisés).
- Chargement latéral (Tableaux 11.16 à 11.20) et axial incliné (Tableau 11.22).
- Coefficients 11.4.2(5) bois–métal (0,7) et 11.4.2(6) bois–panneau (0,85).
- Règle de quinconce, Formule (11.34), avec vérification interactive.
- Espacements maximaux §11.4.5 (40d / 20d, limites CLT).
- Renvoi systématique au tableau et au paragraphe de la norme utilisés.

## Limites

- Les valeurs sont les valeurs recommandées de la norme ; les Annexes Nationales peuvent
  différer.
- GL/GST/BGL ne figurent pas explicitement dans l'en-tête du Tableau 11.16 : les règles
  SL/PL sont appliquées par usage courant (signalé dans l'application).
- Ne couvre pas le calcul des résistances, uniquement les espacements (voir dossier `resistance/`).

---

## 2. Résistance des assemblages (`resistance/`)

Trois interfaces séparées pour éviter la surcharge de données, ouvertes depuis
`resistance/index.html`, avec moteur de calcul partagé `ec5-res.js`.

### Module 1 — `lateral.html` : chargement latéral

- Modes de rupture Johansen (a) à (f), Formule (11.14), avec détection du mode
  déterminant ; simple cisaillement (6 modes) et double cisaillement symétrique
  (modes a, b, d, f — §11.2.3.2(2)).
- Portance locale fh,k (Tableau 11.6) pour les matériaux du Tableau 5.1 et l'acier
  (plaques, kplt), effets d'angle au fil (k90) et à l'axe (vis, LVL).
- Moment d'écoulement plastique My,k (Tableau 11.7), effet corde (Tableaux 11.8
  et 11.9, Formule 11.19), nombre efficace nef (Tableau 11.10).
- Fv,d = FD,d + Frp,d (Formule 11.13), FD,d = kmod·FD,k/γR ; résistance de
  l'assemblage n90·nef·Fv,d (Formule 11.21) ; vérification th1/th2 vs th,req
  (Tableau 11.4).

### Module 2 — `axial.html` : chargement axial

- Traction : Fax,t,d = min{kmod/γR·max(Fpull,k ; Fw,k) ; Ft,k/γM2} (Formule 11.1),
  Fpull,k (Tableau 11.1), Fw,k (Tableau 11.2), Ft,k (Formules 11.4–11.5),
  nef axial (§11.3.4).
- Compression : Fw,k + chaîne de flambement (Formules 11.5–11.12).

### Module 3 — `connecteurs.html` : anneaux fendus et crampons

- Anneaux fendus (Formules 11.65–11.71) et crampons C1–C11 (Formules 11.74–11.80),
  coefficients k1 à k5 détaillés, contribution du boulon (Formule 11.17 simplifiée
  avec th,req = 1,15·4·√(My,k/(fh,k·d)), Formule 11.18).

### Paramètres communs

- kmod (Tableau 5.4, classes SC1–SC4 × 5 durées) et γ (Tableau 4.4 :
  γR = 1,30, γM1 = 1,10, γM2 = 1,25 — valeurs NDP).
- Chaque résultat renvoie à la formule ou au tableau de la norme utilisé.
