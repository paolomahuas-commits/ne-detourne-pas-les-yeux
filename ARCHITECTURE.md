# Ne détourne pas les yeux : notice technique

Jeu d'horreur 3D à la première personne. Site statique, modules ES sans compilation ; three.js est fourni dans `lib/`. Cette notice ne contient que du technique : le dépôt est public, aucune donnée personnelle ne doit y figurer.

## Fichiers
- `index.html` : écrans (menu, réglages, commandes, lettres, affichage en jeu), styles, polices et carte d'importation des modules.
- `js/main.js` : objet global `G` (état, dialogues, objectifs, sauvegarde, capture, boucle), chargement et réglages.
- `js/moteur.js` : rendu (HDR, halo lumineux, occlusion ambiante, passe finale), matériaux, neige, niveaux de qualité `Q` (bas, moyen, haut).
- `js/construire.js` : construction des décors (`Bat` : boîtes, murs à ouvertures, bâtisses, mobilier photographié en instances), textes peints (`ecrit`, `peinture`).
- `js/zone.js` : classe commune des lieux (collisions, sol, chemins, interactions `use`, déclencheurs `quand`, cachettes, guide).
- `js/joueur.js` : déplacement, regard, lampe, souffle, yeux fermés, cachettes.
- `js/acteurs.js` : `Bonhomme` (bouge quand il n'est pas regardé) et `Collecteur` (patrouille, enquête, poursuite, capture).
- `js/son.js` : effets spatialisés, boucles, réverbération par lieu.
- `js/zones/` : `route`, `place`, `maison`, `eglise`, `crypte`, `foret`, `antre` (contient aussi l'épilogue `aube`) et `menu`.
- `assets/` : `models` (GLB), `tex` (couleur `_c`, relief `_n`, rugosité et occlusion `_a`), `snd` (MP3), `polices`.
- `outils/` : générateurs Python (Blender et numpy) des personnages, de la nature, des sons et des premières textures. Attention : `textures.py` écraserait les textures photographiques actuelles.
- `js/dessins.js` : dessins d'enfants et pages manuscrites ; les mêmes servent dans le décor (`feuille`, `livre`) et à l'écran de lecture (`dessin` dans `G.lit`).
- `tests/` : `verif.js` (vérification complète), `rendu.js` (textes enfouis, blocages d'image) et `robot.js` (joueur automatique).
- `manifest.webmanifest`, `sw.js`, `icon-*.png` : installation et mode hors ligne, activés seulement sur github.io.

## Fonctionnement
- Le scénario s'écrit en coroutines pilotées par le temps du jeu : `await G.attend(s)`, `await G.jusqua(condition)`, résolues dans `G.pas(dt)`. La simulation est donc reproductible sans affichage.
- Points de reprise : `G.sauve(zone, etape)`. Une zone reçoit son étape dans `demarre(etape)` et doit savoir reprendre à chacune.
- Capture : `G.crie()` n'affiche plus que le Collecteur (calque 5) sur un fond noir, puis `Collecteur.bondit()` ancre ses yeux à la hauteur de ceux du joueur. Aucun décor n'apparaît, quel que soit l'endroit.
- Délai de réaction : le Collecteur se fige et crie avant de courir (`repere()`, 1,35 s au moins). S'il a vu le joueur entrer dans une cachette, celui-ci a 2,5 s pour ressortir ; à la sortie, le Collecteur recule (`surprend()`).
- Lumières : leur nombre et celui des ombres ne changent jamais en cours de jeu (on règle l'intensité, on ne retire rien). Sinon tous les matériaux sont recompilés et l'image se fige. `Moteur.chauffe()` affiche une fois tout le lieu pendant l'écran noir.
- Difficulté : elle s'adoucit d'elle-même après plusieurs captures (`G.aise()`).
- Les polices sont attendues avant la construction des décors, car des textes sont peints dans les textures.

## Paramètres d'adresse (essais)
`?zone=eglise&etape=1` ouvre un lieu à une étape ; `q=bas|moyen|haut` fixe la qualité ; `dpr=1` fixe la résolution ; `manuel` désactive la boucle (avancer avec `G.pas(dt)`) ; `yeux` active la mécanique des yeux fermés ; `sansrendu` supprime l'affichage.

## Vérification après chaque modification
`node tests/verif.js` (nécessite Node et Playwright avec Chromium) : démarre un serveur local, joue une partie complète vers chacune des deux fins, avec de vraies captures. Doit finir par « Tout est bon ».

`node tests/rendu.js` contrôle chaque chapitre : textes peints visibles et aucun matériau recompilé en cours de jeu. Doit finir par « Rendu correct ».

Un essai plus court se fait avec `tests/robot.js`, décrit en tête du fichier.

## Ce qui n'est pas vérifié automatiquement
Le rendu sonore à l'oreille, la fluidité sur une vraie carte graphique et la durée réelle pour un joueur.

## Règles de conception
- Jeu original : aucun personnage, nom, texte ou musique existants.
- La peur vient du regard et de la suggestion : pas de violence montrée sur les enfants.
- Augmenter `V` dans `sw.js` si un fichier est retiré ou renommé.
