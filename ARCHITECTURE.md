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
- `js/ciel.js` : voûte du ciel (dégradé, Voie lactée, Lune texturée, nuages, montagnes), étoiles réelles (`assets/tex/etoiles.json` : en base64, 5 entiers de 16 bits par étoile) et étoiles filantes.
- `js/langue.js` et `js/langue_en.js` : traduction. La phrase française du code sert de clé ; `tr()` la remplace. Les phrases à nombre variable passent par `MOTIFS`.
- `js/parties.js` : liste des parties, code de reprise (`code`, `decode`), copie privée dans la base de l'artefact Claude quand elle existe.
- `js/reglages.js` : tous les réglages dans un tableau (`DEF`, onglets) ; `G.applique()` dans `main.js` les met en œuvre.
- `js/touches.js` : touches personnalisables ; le jeu ne manipule que les codes d'origine (`canon`).
- `js/manette.js` : manette ; `BOUTONS` donne le bouton d'origine de chaque action, `opt.boutons` ceux que le joueur a choisis.
- `js/indices.js` : indices par objectif, empreintes lumineuses et temps de blocage.
- `js/duo.js` : partie à deux (synchronisation, captures, délivrance, Collecteur qui choisit sa proie). `G.duo` est nul quand on joue seul.
- `js/reseau.js` : liaison directe WebRTC, avec PeerJS pour la mise en relation, et secours par échange de textes.
- `js/salon.js` : création d'une partie, code, lien d'invitation, choix du personnage, reconnexion.
- `js/partenaire.js` : personnage de l'autre joueur (modèles `heros_adrien` et `heros_lucie`, lampe, statue de neige).
- `js/dialogues_duo.js` : répliques, textes et fins propres à la partie à deux.
- `js/son.js` : effets spatialisés, boucles, réverbération par lieu.
- `js/zones/` : `route`, `place`, `maison`, `eglise`, `crypte`, `foret`, `antre` (contient aussi l'épilogue `aube`) et `menu`.
- `assets/` : `models` (GLB), `tex` (couleur `_c`, relief `_n`, rugosité et occlusion `_a`), `snd` (MP3), `polices`.
- `outils/` : générateurs Python (Blender et numpy) des personnages, de la nature, des sons et des premières textures. Attention : `textures.py` écraserait les textures photographiques actuelles.
- `js/dessins.js` : dessins d'enfants et pages manuscrites ; les mêmes servent dans le décor (`feuille`, `livre`) et à l'écran de lecture (`dessin` dans `G.lit`).
- `tests/` : `verif.js` (vérification complète), `rendu.js` (textes vides ou enfouis, blocages d'image), `cachettes.js` (vue depuis chaque cachette), `menus.js` (parties, code, réglages, touches, langue) `manette.js` (manette simulée) et `robot.js` (joueur automatique). À deux : `duo.js` (un scénario par lieu), `robot_duo.js` (deux joueurs automatiques), `rendu_duo.js` (partenaire à l'image), `salon.js` et `liaison.js` (vraie liaison entre deux navigateurs), sur le banc `banc_duo.js`.
- `manifest.webmanifest`, `sw.js`, `icon-*.png` : installation et mode hors ligne, activés seulement sur github.io.

## Fonctionnement
- Le scénario s'écrit en coroutines pilotées par le temps du jeu : `await G.attend(s)`, `await G.jusqua(condition)`, résolues dans `G.pas(dt)`. La simulation est donc reproductible sans affichage.
- Points de reprise : `G.sauve(zone, etape)`. Une zone reçoit son étape dans `demarre(etape)` et doit savoir reprendre à chacune.
- Sauvegarde : `G.va` enregistre aussi la partie à l'entrée de chaque chapitre. `G.partie` est la partie en cours ; elle est nulle pendant les essais.
- Nouvelle phrase : l'écrire en français dans le code, puis ajouter sa traduction dans `js/langue_en.js`. `verif.js` échoue si une phrase manque.
- Indices : ils arrivent après le délai choisi (5 minutes d'origine), puis deux autres de plus en plus précis. `G.cible()` donne la position du but au repère et aux empreintes.
- Cachettes : `Zone.veille` règle la lueur visible depuis une cachette ; elle baisse quand le Collecteur approche.
- Capture : `G.crie()` n'affiche plus que le Collecteur (calque 5) sur un fond noir, puis `Collecteur.bondit()` ancre ses yeux à la hauteur de ceux du joueur. Aucun décor n'apparaît, quel que soit l'endroit.
- Délai de réaction : le Collecteur se fige et crie avant de courir (`repere()`, 1,35 s au moins). S'il a vu le joueur entrer dans une cachette, celui-ci a 2,5 s pour ressortir ; à la sortie, le Collecteur recule (`surprend()`).
- Lumières : leur nombre et celui des ombres ne changent jamais en cours de jeu (on règle l'intensité, on ne retire rien). Sinon tous les matériaux sont recompilés et l'image se fige. `Moteur.chauffe()` affiche une fois tout le lieu pendant l'écran noir.
- Difficulté : choisie par le joueur (`G.opt.diff`), elle s'adoucit d'elle-même après plusieurs captures (`G.aise()`).
- Les polices sont attendues avant la construction des décors, car des textes sont peints dans les textures.

## Partie à deux
- Les deux ordinateurs exécutent les mêmes scripts de lieu, chacun avec son joueur `G.J`. `G.duo.K` est l'autre joueur.
- Conditions : `quand` et `jusqua` deviennent communes, remplies dès que l'un des deux les remplit ; avec `{tous:true}`, il faut les deux en même temps ; avec `{local:true}`, elles ne concernent que ce joueur. Elles sont reconnues d'un ordinateur à l'autre par l'empreinte de leur texte source : les deux joueurs doivent avoir la même version (`VERSION` dans `reseau.js`, à augmenter à chaque changement de scénario).
- Actions : `use(..., {tous:rayon})` exige l'autre joueur à proximité ; `tenir` et `kt` créent un appui prolongé ; `repos` impose un délai entre deux usages ; `local` ne concerne que ce joueur.
- L'hôte décide seul des bonshommes, du Collecteur, des captures et des énigmes à deux (`D.evt`, `D.sur`). L'invité affiche ce qu'il reçoit.
- Chaque changement de lieu augmente l'époque `ep`. Un message d'une époque passée est ignoré.
- Une réplique interrompue doit toujours résoudre sa promesse, sinon le scénario s'arrête chez ce joueur : le lieu n'est pas rechargé après une capture.

## Paramètres d'adresse (essais)
`?zone=eglise&etape=1` ouvre un lieu à une étape ; `q=bas|moyen|haut` fixe la qualité ; `dpr=1` fixe la résolution ; `manuel` désactive la boucle (avancer avec `G.pas(dt)`) ; `yeux` active la mécanique des yeux fermés ; `sansrendu` supprime l'affichage ; `langue=en` ouvre le jeu en anglais. À deux : `rejoindre=CODE` ouvre l'invitation ; `reseau=local` relie deux onglets du même navigateur ; `serveur=localhost:9000` utilise un serveur PeerJS local.

## Vérification après chaque modification
`node tests/verif.js` (nécessite Node et Playwright avec Chromium) : démarre un serveur local, joue une partie complète vers chacune des deux fins, la première en français et la seconde en anglais, avec de vraies captures. Doit finir par « Tout est bon ».

`node tests/rendu.js` contrôle chaque chapitre : textes peints visibles et aucun matériau recompilé en cours de jeu. Doit finir par « Rendu correct ».

`node tests/cachettes.js` entre dans chaque cachette, à plusieurs moments du récit, et mesure ce que l'on y voit. Doit finir par « Cachettes lisibles ». Une cachette se règle dans sa zone avec `clair` (intensité de la lueur) et `halo` (distance de la lueur devant les portes).

`node tests/menus.js` rejoue l'accueil, les sauvegardes, le code de reprise, les réglages et la langue. Doit finir par « Menus corrects ».

Partie à deux, avec un serveur local sur le port 8123 (`RACINE=http://127.0.0.1:8123/`) : `node tests/duo.js <lieu>` pour chacun des 13 scénarios (`LANGUE=en` pour l'anglais), `node tests/robot_duo.js "zone=foret&etape=0" antre`, `node tests/rendu_duo.js`. Avec en plus `npx peerjs --port 9000` : `node tests/salon.js fr`, `node tests/liaison.js code` et `node tests/liaison.js manuel`.

Un essai plus court se fait avec `tests/robot.js`, décrit en tête du fichier.

## Ce qui n'est pas vérifié automatiquement
Le rendu sonore à l'oreille, la fluidité sur une vraie carte graphique, la durée réelle pour un joueur et la liaison entre deux domiciles.

## Règles de conception
- Jeu original : aucun personnage, nom, texte ou musique existants.
- La peur vient du regard et de la suggestion : pas de violence montrée sur les enfants.
- Augmenter `V` dans `sw.js` si un fichier est retiré ou renommé.
