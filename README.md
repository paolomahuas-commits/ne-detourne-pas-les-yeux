# Ne détourne pas les yeux

Jeu d'horreur de Noël en 3D, à la première personne, jouable sur ordinateur dans le navigateur (clavier et souris).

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
| Retenir son souffle (caché) | Espace |
| Revoir l'objectif | Tab |
| Pause | Échap |

Trois niveaux de qualité sont proposés dans les réglages ; choisissez « Légère » si l'image saccade.

## Lancer en local

Le jeu est un site statique, sans compilation. Il doit passer par un serveur local (l'ouverture directe du fichier ne fonctionne pas) :

```bash
python3 -m http.server 8123
```

Puis ouvrez http://localhost:8123/.

## Crédits

Voir [CREDITS.md](CREDITS.md). Le fonctionnement interne est décrit dans [ARCHITECTURE.md](ARCHITECTURE.md).
