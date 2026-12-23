import { Component, computed, inject, model } from '@angular/core';
import { EurosPipe } from '../pipes/euros.pipe';
import { TransactionsService } from '../services/transactions.service';

@Component({
  selector: 'app-depenses-categories',
  imports: [EurosPipe],
  template: `
    <h2>Où part l'argent</h2>
    @for (ligne of lignes(); track ligne.categorie) {
      <button
        type="button"
        [attr.aria-pressed]="ligne.categorie === categorie()"
        (click)="basculer(ligne.categorie)"
      >
        <span>{{ ligne.categorie }}</span>
        <span class="montant">{{ ligne.centimes | euros }}</span>
        <span class="barre"><i [style.width.%]="ligne.largeur"></i></span>
      </button>
    } @empty {
      <p>Aucune dépense ce mois-ci.</p>
    }
  `,
  styles: `
    h2 {
      margin-bottom: 12px;
    }
    button {
      display: grid;
      grid-template-columns: 1fr auto;
      gap: 6px 12px;
      width: calc(100% + 24px);
      margin-inline: -12px;
      padding: 9px 12px;
      border: 0;
      border-radius: 12px;
      background: none;
      text-align: left;
    }
    button:hover {
      background: var(--subtle);
    }
    .montant {
    }
    .barre {
      grid-column: 1 / -1;
      height: 6px;
      border-radius: 3px;
      background: var(--track);
    }
    i {
      display: block;
      height: 100%;
      border-radius: 3px;
      background: var(--fg);
      transition:
        width var(--glisse),
        background 0.2s;
    }
    [aria-pressed='true'] {
      font-weight: 600;
    }
    [aria-pressed='true'] i {
      background: var(--series-1);
    }
    p {
      color: var(--fg-muted);
    }
  `,
})
export class DepensesCategories {
  private readonly service = inject(TransactionsService);

  /** Catégorie sur laquelle la liste des transactions est filtrée. */
  readonly categorie = model<string | null>(null);

  /** La largeur est la part de la catégorie dans les dépenses du mois. */
  protected readonly lignes = computed(() => {
    const total = this.service.bilan().depenses;
    return this.service
      .depensesParCategorie()
      .map((c) => ({ ...c, largeur: (c.centimes / total) * 100 }));
  });

  protected basculer(categorie: string): void {
    this.categorie.update((actuelle) => (actuelle === categorie ? null : categorie));
  }
}
