import { dateIso, derniersMois } from '../modeles/mois';
import { Transaction, TypeTransaction } from '../modeles/transaction';

type Ligne = [
  jour: number,
  libelle: string,
  type: TypeTransaction,
  categorie: string,
  euros: number[],
];

// Un montant par mois, du plus ancien au plus récent (0 = rien ce mois-là).
const LIGNES: Ligne[] = [
  [1, 'Salaire alternance', 'revenu', 'Salaire', [1050, 1050, 1050, 1120, 1120, 1120]],
  [12, 'Montage vidéo client', 'revenu', 'Freelance', [0, 180, 0, 240, 150, 320]],
  [3, 'Loyer', 'depense', 'Logement', [480, 480, 480, 480, 480, 480]],
  [6, 'Supermarché', 'depense', 'Courses', [96.4, 112.35, 88.9, 104.2, 121.15, 98.6]],
  [17, 'Marché et épicerie', 'depense', 'Courses', [64.8, 71.2, 83.45, 59.9, 77.3, 92.75]],
  [5, 'Pass transport', 'depense', 'Transport', [90.8, 90.8, 90.8, 90.8, 90.8, 90.8]],
  [
    8,
    'Forfait mobile et streaming',
    'depense',
    'Abonnements',
    [28.98, 28.98, 28.98, 34.98, 34.98, 34.98],
  ],
  [14, 'Sorties', 'depense', 'Loisirs', [210, 145.5, 62, 88.4, 54.9, 76.2]],
  [19, 'Achats divers', 'depense', 'Autre', [45, 320, 38.5, 52, 29.9, 164.3]],
];

/** Données fictives, calées sur les six derniers mois. */
export function donneesExemple(aujourdhui: Date): Transaction[] {
  const limite = dateIso(aujourdhui);
  return derniersMois(aujourdhui, 6).flatMap((mois, m) =>
    LIGNES.map(([jour, libelle, type, categorie, euros], i) => ({
      id: `exemple-${m}-${i}`,
      libelle,
      type,
      categorie,
      centimes: Math.round(euros[m] * 100),
      date: `${mois}-${String(jour).padStart(2, '0')}`,
    })).filter((t) => t.centimes > 0 && t.date <= limite),
  );
}
