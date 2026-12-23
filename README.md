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

**1 connecteur = 1 interface** : hub illustré `resistance/index.html` vers six
pages dédiées, avec moteur de calcul partagé `ec5-res.js`. Chaque page suit la
même mise en page (projet · éléments assemblés · connecteur · axial · schéma ·
résultats) et affiche les résultats **dès l'ouverture** (configuration
pré-remplie dans le domaine des formules).

| Page | Connecteur | Calculs |
|---|---|---|
| `pointes.html` | Pointes lisses / profilées | Modes (a)–(f) (11.14), effet corde (11.19), arrachement Tableaux 11.1/11.2 |
| `vis.html` | Vis agréées, tiges à filetage bois | Modes (a)–(f), My,k sur d1 (Tableau 11.5), axial Fw,k + Fpull,k + Ft,k |
| `boulons.html` | Boulons, broches, tiges nervurées | Modes (a)–(f), préperçage, traction Ft,k/γM2 |
| `agrafes.html` | Agrafes (revêtues ou non) | FD,k par agrafe = 2 × jambe (§11.2.3.1(2)), retrait Tableau 11.2 |
| `anneaux.html` | Anneaux fendus / plaques de cisaillement | (11.65)–(11.71), contribution du boulon (11.17)/(11.18) |
| `crampons.html` | Crampons C1–C11 | (11.74)–(11.78), a3,t auto, contribution du boulon |

### Sur chaque page

- **Taux de travail** : barres colorées Fv,Ed/Fv,Rd (et axial le cas échéant).
- **Tuiles de synthèse** : résistance de l'assemblage, résistance par organe,
  mode de rupture déterminant, effet corde / traction.
- **Tableaux** : modes de rupture (11.14) avec mode déterminant surligné,
  profondeurs vs th,req (Tableau 11.4) ou épaisseurs minimales (§11.7.2(3)).
- **Schéma SVG** de la coupe de l'assemblage.
- **Note de calcul** : synthèse justificative complète (données, formules,
  substitutions numériques, résultats intermédiaires et finaux, références aux
  formules/tableaux), régénérée à chaque calcul et **imprimable seule**
  (bouton « Imprimer la note » — les éléments d'écran sont masqués à l'impression).

### Paramètres communs

- kmod (Tableau 5.4, classes SC1–SC4 × 5 durées) et γ (Tableau 4.4 :
  γR = 1,30, γM1 = 1,10, γM2 = 1,25 — valeurs NDP).
- Portance locale fh,k (Tableau 11.6) pour les matériaux du Tableau 5.1 et
  l'acier (kplt) ; moment plastique My,k (Tableau 11.7) ; effet corde
  (Tableaux 11.8/11.9) ; nef (Tableau 11.10).
- Chaque résultat renvoie à la formule ou au tableau de la norme utilisé.
