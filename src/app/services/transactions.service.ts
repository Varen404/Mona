import { Injectable, computed, effect, signal } from '@angular/core';
import { environnement } from '../../environnement';
import { cleMois, derniersMois, joursDansMois } from '../modeles/mois';
import { Transaction, TypeTransaction } from '../modeles/transaction';
import { donneesExemple } from './donnees-exemple';

const CLE_STOCKAGE = 'tableau-de-bord-financier';

/**
 * Le « cerveau » de l'application : il détient les données et fait tous les calculs.
 * Les composants se contentent d'afficher ce qu'il expose.
 */
@Injectable({ providedIn: 'root' })
export class TransactionsService {
  readonly aujourdhui = environnement.aujourdhui;

  // signal() : une valeur que l'on peut modifier et que l'écran surveille.
  private readonly transactions = signal<Transaction[]>(this.charger());
  readonly moisChoisi = signal(cleMois(this.aujourdhui));
  readonly derniereAjoutee = signal<string | null>(null);
  readonly derniereSupprimee = signal<Transaction | null>(null);

  readonly moisDisponibles = derniersMois(this.aujourdhui, 6);

  // computed() : une valeur recalculée toute seule quand un signal utilisé change.
  readonly transactionsDuMois = computed(() =>
    this.transactions()
      .filter((t) => t.date.startsWith(this.moisChoisi()))
      .sort((a, b) => b.date.localeCompare(a.date)),
  );

  readonly historique = computed(() =>
    this.moisDisponibles.map((mois) => ({
      mois,
      revenus: this.total('revenu', mois),
      depenses: this.total('depense', mois),
    })),
  );

  readonly bilan = computed(() => {
    const revenus = this.total('revenu', this.moisChoisi());
    const depenses = this.total('depense', this.moisChoisi());
    const solde = revenus - depenses;
    return { revenus, depenses, solde, tauxEpargne: revenus > 0 ? solde / revenus : null };
  });

  /** Ce qu'on peut dépenser chaque jour jusqu'à la fin du mois, aujourd'hui compris. */
  readonly budgetParJour = computed(() => {
    const mois = this.moisChoisi();
    const { solde } = this.bilan();
    // Un mois passé ou un solde épuisé : il n'y a plus rien à répartir.
    if (mois !== cleMois(this.aujourdhui) || solde <= 0) return null;
    const dernierJour = joursDansMois(mois);
    const joursRestants = dernierJour - this.aujourdhui.getDate() + 1;
    return { centimes: Math.floor(solde / joursRestants), dernierJour, joursRestants };
  });

  /** Ce qu'il reste à la fin de chaque jour du mois. S'arrête à aujourd'hui pour le mois en cours. */
  readonly soldeParJour = computed(() => {
    const mois = this.moisChoisi();
    const enCours = mois === cleMois(this.aujourdhui);
    const soldes = new Array<number>(
      enCours ? this.aujourdhui.getDate() : joursDansMois(mois),
    ).fill(0);
    for (const t of this.transactionsDuMois()) {
      const jour = Number(t.date.slice(8));
      const montant = t.type === 'revenu' ? t.centimes : -t.centimes;
      // Un mouvement compte pour son jour et pour tous les suivants.
      for (let i = jour - 1; i < soldes.length; i++) soldes[i] += montant;
    }
    return soldes;
  });

  readonly depensesParCategorie = computed(() => {
    const totaux = new Map<string, number>();
    for (const t of this.transactionsDuMois()) {
      if (t.type === 'depense') {
        totaux.set(t.categorie, (totaux.get(t.categorie) ?? 0) + t.centimes);
      }
    }
    return [...totaux]
      .map(([categorie, centimes]) => ({ categorie, centimes }))
      .sort((a, b) => b.centimes - a.centimes);
  });

  constructor() {
    // effect() : du code relancé à chaque changement. Ici, la sauvegarde automatique.
    effect(() => {
      const json = JSON.stringify(this.transactions());
      if (environnement.demo) return;
      try {
        localStorage.setItem(CLE_STOCKAGE, json);
      } catch {
        // Stockage indisponible (navigation privée) : l'application marche, sans sauvegarde.
      }
    });
  }

  ajouter(nouvelle: Omit<Transaction, 'id'>): void {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    this.transactions.update((liste) => [...liste, { ...nouvelle, id }]);
    this.moisChoisi.set(nouvelle.date.slice(0, 7));
    this.derniereAjoutee.set(id);
  }

  supprimer(transaction: Transaction): void {
    this.transactions.update((liste) => liste.filter((t) => t.id !== transaction.id));
    this.derniereSupprimee.set(transaction);
  }

  annulerSuppression(): void {
    const transaction = this.derniereSupprimee();
    if (!transaction) return;
    this.transactions.update((liste) => [...liste, transaction]);
    this.derniereSupprimee.set(null);
  }

  private total(type: TypeTransaction, mois: string): number {
    return this.transactions()
      .filter((t) => t.type === type && t.date.startsWith(mois))
      .reduce((somme, t) => somme + t.centimes, 0);
  }

  private charger(): Transaction[] {
    if (environnement.demo) return donneesExemple(this.aujourdhui);
    try {
      const json = localStorage.getItem(CLE_STOCKAGE);
      if (json) return JSON.parse(json) as Transaction[];
    } catch {
      // Données illisibles : on repart des exemples.
    }
    return donneesExemple(this.aujourdhui);
  }
}
