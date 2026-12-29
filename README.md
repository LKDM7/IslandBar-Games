# IslandBar Games

Mini-jeux à télécharger depuis l’onglet **Jeux** d’[IslandBar Lite](https://github.com/LKDM7/IslandBar-Lite). Ce dépôt contient les vignettes, les règles et les niveaux. Le moteur de jeu fait partie de Lite.

La prise en charge du catalogue est en cours de test. L’onglet Jeux sera disponible dans une prochaine version de Lite.

| Aperçu du plateau | Jeu | But |
| --- | --- | --- |
| <img src="covers/eclats-1.png" width="100" alt="Grille de neuf cases aux quatre coins allumés"> | **Éclats** | Allume toute la grille. Un clic inverse une case et ses voisines. |
| <img src="covers/traversee-1.png" width="100" alt="Chemin de cases vertes menant au losange jaune"> | **Traversée** | Depuis le losange, parcours chaque case une seule fois. |

## Utiliser le catalogue

Ouvre **Jeux**, puis sélectionne la vignette du jeu à télécharger. Le jeu apparaît dans **Mes jeux** une fois le téléchargement vérifié. Clique sur **Jouer** pour le lancer directement dans la barre. Le jeu reste accessible hors ligne, même après avoir fermé Lite.

- [catalog.json](catalog.json) décrit les jeux disponibles, avec leurs libellés, leur version, leur taille et leurs empreintes SHA-256.
- [covers/](covers/) contient les vignettes PNG. Lite peut les afficher sans récupérer les niveaux.
- [games/](games/) contient un fichier JSON par jeu et par version. Lite récupère celui que tu choisis lors d’une installation ou d’une mise à jour.
- [tests/solutions.json](tests/solutions.json) fournit un parcours gagnant pour chaque niveau. Lite ne télécharge pas ce fichier.

GitHub reçoit les requêtes de lecture du catalogue, des vignettes et des jeux choisis. Les parties et la progression restent sur le PC. Les jeux sont des données. Lite n’exécute aucun script ou programme téléchargé depuis ce dépôt.

## Ajouter un jeu de grille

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

Le catalogue accepte jusqu’à 48 jeux. Ajouter un jeu compatible avec ce format ne demande aucune mise à jour de Lite. Une nouvelle mécanique en dehors de ces règles demande une évolution du moteur.
