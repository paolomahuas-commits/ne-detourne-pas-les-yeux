# Ne détourne pas les yeux

Jeu d'horreur de Noël en 3D, à la première personne, jouable sur ordinateur dans le navigateur (clavier et souris, ou manette).

Jouer, sans compte ni installation : https://paolomahuas-commits.github.io/ne-detourne-pas-les-yeux/

Le 24 décembre 2006, Élise Morel, 7 ans, a disparu à Saint-Orvain. Vingt ans plus tard, son grand frère revient dans le village abandonné. Les bonshommes de neige sont toujours là. Ils bougent quand on ne les regarde pas.

Comptez environ 25 minutes, au casque et dans le noir. La partie se sauvegarde seule et comporte deux fins. Elle se joue seul ou à deux, en ligne.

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
| À deux : siffler pour se retrouver | T |

Toutes les touches se changent dans les réglages.

### Manette

Manette Xbox, PlayStation ou compatible, branchée ou appairée à l'ordinateur ; appuyez sur un bouton pour qu'elle soit reconnue. Les libellés à l'écran suivent le dernier appareil utilisé.

| Action | Xbox | PlayStation |
| --- | --- | --- |
| Se déplacer / regarder | Stick gauche / stick droit | Stick gauche / stick droit |
| Courir | LT (ou clic du stick gauche) | L2 (ou L3) |
| Agir, lire, ouvrir, se cacher | A | ✕ |
| Lampe | Y | △ |
| Retenir son souffle, fermer les yeux | RT | R2 |
| Revoir l'objectif | X | □ |
| Demander un indice | RB | R1 |
| Pause | Menu | Options |
| À deux : siffler | LB | L1 |
| Menus : choisir / valider / revenir | Croix ou stick gauche / A / B | Croix ou stick gauche / ✕ / ○ |

Tous ces boutons se changent dans Réglages, onglet Commandes, comme les touches du clavier ; la sensibilité du regard à la manette s'y règle aussi. Le navigateur peut exiger un premier clic ou une touche du clavier pour activer le son et le plein écran.

## Jouer à deux

Chacun joue sur son ordinateur, où qu'il soit. L'un incarne Adrien, l'autre Lucie, la meilleure amie d'Élise, qui avait tout vu et que personne n'a crue.

1. Le premier joueur choisit « Jouer à deux », puis « Créer la partie ». Il envoie à son ami le code à six caractères ou le lien d'invitation.
2. L'ami choisit « Rejoindre un ami » et saisit le code, ou ouvre simplement le lien.
3. Le premier joueur choisit les personnages et la difficulté, puis lance la partie.

Appelez-vous au téléphone ou par messagerie vocale pendant la partie : le jeu ne transmet pas la voix.

Ce qui change par rapport à une partie seul :

- Des énigmes se résolvent à deux : l'un place les fusibles pendant que l'autre surveille les bonshommes de neige, l'un tient la manivelle pendant que l'autre prend la clé, les deux treuils de la crypte se tournent en même temps.
- Le Collecteur suit celui qui s'isole ou qui fait du bruit. Siffler l'attire, ce qui permet de sauver l'autre. Il sait aussi imiter le sifflet.
- Un joueur pris devient un bonhomme de neige. L'autre dispose d'un temps limité pour le toucher et le délivrer. Si les deux sont pris, la partie reprend tout près.
- Lucie a ses propres répliques, et les deux fins en tiennent compte.

La mise en relation passe par un service public gratuit, [PeerJS](https://peerjs.com), qui ne reçoit qu'un code tiré au hasard et l'adresse des deux connexions. Ensuite, les deux ordinateurs échangent directement : chacun peut donc connaître l'adresse Internet de l'autre, il vaut mieux jouer avec une personne de confiance. Si le code ne fonctionne pas entre vos deux connexions, « Connexion manuelle » permet de se relier en s'envoyant deux textes. En cas de coupure, le jeu essaie de rétablir la liaison ; chacun peut aussi continuer seul.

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
