import { Component, computed, inject } from '@angular/core';
import { nomMois } from '../modeles/mois';
import { EurosPipe } from '../pipes/euros.pipe';
import { TransactionsService } from '../services/transactions.service';

/** Revenus et dépenses côte à côte. D'après « grouped-bar » (UI Stacks). */
@Component({
  selector: 'app-historique-mensuel',
  imports: [EurosPipe],
  templateUrl: './historique-mensuel.html',
  styleUrl: './historique-mensuel.css',
})
export class HistoriqueMensuel {
  protected readonly service = inject(TransactionsService);
  protected readonly nomMois = nomMois;

  private readonly maximum = computed(() =>
    Math.max(1, ...this.service.historique().flatMap((m) => [m.revenus, m.depenses])),
  );

  protected hauteur(centimes: number): number {
    return (centimes / this.maximum()) * 100;
  }
}
