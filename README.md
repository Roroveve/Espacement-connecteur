# Application « Espacements des connecteurs » — FprEN 1995-1-1:2025 (§11.4)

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
- Ne couvre pas le calcul des résistances (§11.2, 11.3, 11.5 à 11.10), uniquement les
  espacements (§11.4).
