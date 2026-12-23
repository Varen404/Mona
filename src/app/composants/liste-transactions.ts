import { Component, computed, inject, model, signal } from '@angular/core';
import { nomMois } from '../modeles/mois';
import { Transaction } from '../modeles/transaction';
import { EurosPipe } from '../pipes/euros.pipe';
import { TransactionsService } from '../services/transactions.service';

@Component({
  selector: 'app-liste-transactions',
  imports: [EurosPipe],
  templateUrl: './liste-transactions.html',
  styleUrl: './liste-transactions.css',
})
export class ListeTransactions {
  protected readonly service = inject(TransactionsService);
  protected readonly recherche = signal('');
  readonly categorie = model<string | null>(null);

  /** Les transactions filtrées, regroupées par jour. */
  protected readonly jours = computed(() => {
    const texte = this.recherche().trim().toLowerCase();
    const categorie = this.categorie();
    const parJour = new Map<string, Transaction[]>();
    for (const t of this.service.transactionsDuMois()) {
      if (categorie && (t.type !== 'depense' || t.categorie !== categorie)) continue;
      if (!`${t.libelle} ${t.categorie}`.toLowerCase().includes(texte)) continue;
      parJour.set(t.date, [...(parJour.get(t.date) ?? []), t]);
    }
    return [...parJour].map(([date, transactions]) => ({ date, transactions }));
  });

  /** « 2026-12-05 » devient « 5 déc. ». */
  protected jour(date: string): string {
    return `${Number(date.slice(8))} ${nomMois(date.slice(0, 7), 'short')}`;
  }
}
