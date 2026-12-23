# Mona

Mona est un tableau de bord financier, réalisé avec Angular. Il répond à une question simple : combien me reste-t-il ce mois-ci ?

C'est un projet étudiant. Les données affichées sont fictives.

## Fonctionnalités

- Solde du mois, avec ce que l'on peut dépenser chaque jour
- Courbe de l'argent restant, à parcourir à la souris ou au clavier
- Ajout, recherche et suppression de transactions
- Dépenses par catégorie, qui filtrent la liste
- Comparaison des revenus et des dépenses sur six mois
- Sauvegarde dans le navigateur (`localStorage`)

## Essayer la démo

Télécharge `demo-mona.html` et ouvre-le dans un navigateur. Aucune installation n'est nécessaire.

## Technologies

Angular 22, TypeScript, HTML, CSS et Vitest.

## Installation

Il faut Node.js 22.22.3 ou plus (branche 22), 24.15 ou plus (branche 24), ou une version 26 et suivantes.

```bash
git clone https://github.com/Varen404/Mona.git
cd Mona
npm install
npm start
```

L'application s'ouvre ensuite sur `http://localhost:4200`.

## Tests

```bash
npm test
```

## Organisation

| Chemin | Rôle |
|---|---|
| `src/app/modeles/` | Forme des données et fonctions de date |
| `src/app/services/` | Transactions, calculs et sauvegarde |
| `src/app/composants/` | Courbe, liste, formulaire, catégories et historique |
| `src/app/pipes/` | Affichage des montants en euros |
| `src/environnement.demo.ts` | Réglages de la démo : date figée, rien n'est sauvegardé |

## Crédits

Le style et plusieurs composants sont adaptés de [UI Stacks](https://uistacks.dev) (licence MIT) : `tabs`, `stat-card`, `rolling-number` et `grouped-bar`.

## Licence

Code sous licence MIT.
