// Petites fonctions de date. Un mois est représenté par une clé « AAAA-MM ».

const deux = (n: number) => String(n).padStart(2, '0');

export function cleMois(date: Date): string {
  return `${date.getFullYear()}-${deux(date.getMonth() + 1)}`;
}

export function dateIso(date: Date): string {
  return `${cleMois(date)}-${deux(date.getDate())}`;
}

/** Les `nombre` derniers mois, du plus ancien au plus récent. */
export function derniersMois(aujourdhui: Date, nombre: number): string[] {
  return Array.from({ length: nombre }, (_, i) =>
    cleMois(new Date(aujourdhui.getFullYear(), aujourdhui.getMonth() - (nombre - 1 - i), 1)),
  );
}

export function nomMois(cle: string, format: 'long' | 'short' = 'long'): string {
  const [annee, mois] = cle.split('-').map(Number);
  return new Date(annee, mois - 1, 1).toLocaleDateString('fr-FR', { month: format });
}

export function joursDansMois(cle: string): number {
  const [annee, mois] = cle.split('-').map(Number);
  return new Date(annee, mois, 0).getDate();
}
