# Ne détourne pas les yeux

Jeu d'horreur de Noël en 3D, à la première personne, jouable sur ordinateur dans le navigateur (clavier et souris).

Jouer, sans compte ni installation : https://paolomahuas-commits.github.io/ne-detourne-pas-les-yeux/

Le 24 décembre 2006, Élise Morel, 7 ans, a disparu à Saint-Orvain. Vingt ans plus tard, son grand frère revient dans le village abandonné. Les bonshommes de neige sont toujours là. Ils bougent quand on ne les regarde pas.

Comptez environ 25 minutes, au casque et dans le noir. La partie se sauvegarde seule et comporte deux fins.

Avertissement : sursauts sonores, lumières vacillantes, disparition d'enfants. Pour un public averti.

## Commandes

| Action | Touche |
| --- | --- |
| Se déplacer | Z Q S D (W A S D sur un clavier QWERTY) ou flèches |
| Regarder | Souris |
| Courir | Maj |
| Agir, lire, ouvrir, se cacher | E |
| Lampe | F |
| Retenir son souffle (caché), fermer les yeux | Espace |
| Revoir l'objectif | Tab |
| Demander un indice | H |
| Pause | Échap ou P |

Toutes les touches se changent dans les réglages.

## Langue

Le jeu existe en français et en anglais. Deux drapeaux, en haut à droite de l'accueil, des réglages et de la pause, changent la langue à tout moment : menus, dialogues, lettres, indices et inscriptions du décor.

The game is also fully playable in English: click the flag at the top right of the home screen or of the settings.

## Parties et sauvegardes

La partie s'enregistre seule à chaque chapitre et à chaque point de passage. « Reprendre une partie » affiche toutes vos parties. Chacune possède un code de huit caractères, visible dans cette liste et en pause, qui permet de la reprendre sur un autre ordinateur. Le code décrit la progression du moment : il change quand vous avancez.

## Réglages

Plus de 40 réglages, touches comprises, répartis en cinq onglets : image, son, commandes, jeu et confort. Choisissez la qualité « Légère » si l'image saccade.

## Lancer en local

Le jeu est un site statique, sans compilation. Il doit passer par un serveur local (l'ouverture directe du fichier ne fonctionne pas) :

```bash
python3 -m http.server 8123
```

Puis ouvrez http://localhost:8123/.

## Crédits

Voir [CREDITS.md](CREDITS.md). Le fonctionnement interne est décrit dans [ARCHITECTURE.md](ARCHITECTURE.md).
