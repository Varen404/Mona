/** Une transaction ne peut être que l'un de ces deux types : TypeScript refuse toute autre valeur. */
export type TypeTransaction = 'revenu' | 'depense';

export interface Transaction {
  id: string;
  libelle: string;
  /** Montant en centimes, toujours positif : les entiers évitent les erreurs d'arrondi (0.1 + 0.2 !== 0.3). */
  centimes: number;
  type: TypeTransaction;
  categorie: string;
  /** Date au format AAAA-MM-JJ. */
  date: string;
}

export const CATEGORIES: Record<TypeTransaction, string[]> = {
  depense: ['Logement', 'Courses', 'Transport', 'Loisirs', 'Abonnements', 'Autre'],
  revenu: ['Salaire', 'Freelance', 'Autre'],
};
