# IslandBar Games

Mini-jeux à télécharger depuis l’onglet **Jeux** d’[IslandBar Lite](https://github.com/LKDM7/IslandBar-Lite). Ce dépôt contient les vignettes, les règles et les niveaux. Le moteur de jeu fait partie de Lite.

L’onglet **Jeux** est disponible à partir d’[IslandBar Lite 1.12.0](https://github.com/LKDM7/IslandBar-Lite/releases/tag/v1.12.0). Tu peux choisir tes jeux et les retrouver hors ligne dans **Mes jeux**.

| Aperçu du plateau | Jeu | But |
| --- | --- | --- |
| <img src="covers/eclats-1.png" width="100" alt="Grille de neuf cases aux quatre coins allumés"> | **Éclats** | Allume toute la grille. Un clic inverse une case et ses voisines. |
| <img src="covers/traversee-1.png" width="100" alt="Chemin de cases vertes menant au losange jaune"> | **Traversée** | Depuis le losange, parcours chaque case une seule fois. |
| <img src="covers/serpent-1.png" width="100" alt="Un serpent vert et un fruit"> | **Serpent** | Évite les murs et ta queue. Dirige le serpent avec les flèches ou en faisant glisser le pointeur. |
| <img src="covers/blocs-1.png" width="100" alt="Pièces à empiler"> | **Blocs** | Complète des lignes. **C** échange la pièce en réserve et **Entrée** fait tomber la pièce. |
| <img src="covers/labyrinthe-1.png" width="100" alt="Un circuit, un cristal et un gardien"> | **Labyrinthe** | Ramasse toutes les pastilles. Les deux cristaux bleus te protègent pendant 18 pas. |
| <img src="covers/demineur-1.png" width="100" alt="Un fanion et des cases chiffrées"> | **Démineur** | Ouvre les cases sûres avec le clic gauche. Pose ou retire un drapeau avec le clic droit. |
| <img src="covers/fusion-1.png" width="100" alt="Trois tuiles numérotées"> | **Fusion** | Réunis les tuiles identiques avec les flèches. **Retour arrière** annule un déplacement. |
| <img src="covers/blackjack-1.png" width="100" alt="Deux cartes et un jeton"> | **Blackjack** | Approche-toi de 21 sans dépasser. **Espace** distribue ou tire, **Entrée** permet de rester et **D** double la mise. |
| <img src="covers/roulette-1.png" width="100" alt="Roue avec un seul zéro vert"> | **Roulette** | Mise sur un numéro, une couleur ou la parité, puis clique sur **Lancer**. |
| <img src="covers/sudoku-1.png" width="100" alt="Grille partiellement remplie"> | **Sudoku** | Résous 15 grilles à solution unique. Sélectionne une case et saisis un chiffre. **H** donne un indice. |

Le blackjack et la roulette utilisent uniquement des jetons fictifs. Chaque table démarre avec 100 jetons. Aucun achat, retrait ou gain en argent réel n’est possible.

## Utiliser le catalogue

Ouvre **Jeux**, puis sélectionne la vignette du jeu à télécharger. Le jeu apparaît dans **Mes jeux** une fois le téléchargement vérifié. Clique sur **Jouer** pour le lancer directement dans la barre. Le jeu reste accessible hors ligne, même après avoir fermé Lite.

- [catalog.json](catalog.json) décrit les jeux disponibles, avec leurs libellés, leur version, leur taille et leurs empreintes SHA-256.
- [covers/](covers/) contient les vignettes PNG. Lite peut les afficher sans récupérer les niveaux.
- [games/](games/) contient un fichier JSON par jeu et par version. Lite récupère celui que tu choisis lors d’une installation ou d’une mise à jour.
- [tests/solutions.json](tests/solutions.json) fournit un parcours gagnant par niveau pour Éclats et Traversée. Lite ne télécharge pas ce fichier.

GitHub reçoit les requêtes de lecture du catalogue, des vignettes et des jeux choisis. Le niveau atteint, les records, les grilles de sudoku et le nombre de parties terminées restent dans les réglages sur le PC. Les jetons et les autres parties en cours sont conservés en mémoire jusqu’au retrait du jeu ou à la fermeture de Lite. Les jeux sont des données. Lite n’exécute aucun script ou programme téléchargé depuis ce dépôt.

## Ajouter un jeu au format 1

1. Choisis un identifiant unique de 2 à 36 caractères. Commence par une lettre et utilise uniquement des lettres minuscules ASCII, des chiffres et des traits d’union.
2. Crée `games/identifiant-1.json` à partir d’[Éclats](games/eclats-1.json) ou de [Traversée](games/traversee-1.json). Ajoute les règles, les instructions en français et en anglais, puis les niveaux.
3. Fournis une vignette PNG de 320 × 320 pixels dans `covers/identifiant-1.png`. Les fichiers PNG et JSON sont limités à 128 Kio chacun.
4. Ajoute dans `catalog.json` une entrée avec les champs `id`, `version`, `name`, `nameEn`, `summary` et `summaryEn`. Dans `tests/solutions.json`, ajoute une liste de coups par niveau sous la clé `identifiant-1`. Les cases sont numérotées à partir de zéro, de gauche à droite puis de haut en bas, obstacles compris.
5. Avec Node.js 20 ou plus récent, lance les commandes ci-dessous depuis la racine du dépôt. La première vérifie les parcours et recalcule les tailles et empreintes. La seconde valide le catalogue enregistré.

```sh
node tools/catalog.mjs --write
node tools/catalog.mjs
```

Publie le catalogue et les fichiers associés dans le même commit sur `main`. Pour mettre à jour un jeu, conserve son identifiant et augmente sa version entière. Conserve les anciens fichiers pour les catalogues en cache.

## Format de grille 1

Chaque jeu propose de 1 à 64 niveaux. Chaque niveau contient de 2 à 6 lignes de 2 à 6 cases, séparées par `/`. Une case vide est notée `.`, une case allumée `+`, un pion `@` et un obstacle `#`. Le niveau est gagné lorsque la grille ne contient plus l’état indiqué par `remaining`.

- `rule.from` indique les états cliquables et `rule.to` leurs remplacements dans le même ordre.
- `rule.offsets` contient les coordonnées relatives des voisins concernés, sous la forme `[dx, dy]`. Les positions hors grille sont ignorées.
- `rule.neighborFrom` et `rule.neighborTo` définissent la transformation des voisins.
- `rule.requireNeighbor` impose la présence d’au moins un voisin transformable.

## Jeux au format 2

Un fichier au format 2 associe les libellés et les instructions à un objet `options`. Sa propriété `kind` désigne un moteur de Lite. Pour ajouter une variante, reprends la structure du jeu correspondant.

| Moteur | Données du fichier |
| --- | --- |
| `snake` | Taille du plateau, longueur initiale, vitesse et accélération |
| `blocks` | Dimensions du puits, vitesse et formes des pièces. Le pivot est marqué `@`. |
| `maze` | Plan, départ `@`, gardiens `X`, cristaux `*`, vies et durée de protection |
| `mines` | Nombre de lignes, de colonnes et de mines |
| `merge` | Taille de la grille, nombre de tuiles initiales et fréquence des 4 |
| `blackjack` | Solde initial, mise et seuil du croupier |
| `roulette` | Solde initial, jetons disponibles, ordre des 37 cases et numéros rouges |
| `sudoku` | Grilles de 81 chiffres, avec `0` pour une case vide, et réponses dans `options.answers` |

Le script `node tools/catalog.mjs` vérifie les paramètres, la continuité du labyrinthe et l’unicité des solutions de sudoku. Les jeux au format 2 ne nécessitent aucune entrée dans `tests/solutions.json`.

Le catalogue accepte jusqu’à 48 jeux. Ajouter un jeu utilisant un moteur déjà disponible ne demande aucune mise à jour de Lite. Une mécanique inédite demande une évolution du moteur.
