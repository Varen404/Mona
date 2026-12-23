import { Component, computed, inject } from '@angular/core';
import { nomMois } from '../modeles/mois';
import { TransactionsService } from '../services/transactions.service';

/** Sélecteur de mois avec une pastille qui glisse. D'après « tabs », variante pill (UI Stacks). */
@Component({
  selector: 'app-choix-mois',
  template: `
    <div role="group" aria-label="Choix du mois" [style.--rang]="rang()">
      @for (mois of service.moisDisponibles; track mois) {
        <button
          type="button"
          [attr.aria-pressed]="mois === service.moisChoisi()"
          [attr.aria-label]="nomMois(mois)"
          (click)="service.moisChoisi.set(mois)"
        >
          {{ nomMois(mois, 'short') }}
        </button>
      }
    </div>
  `,
  styles: `
    div {
      position: relative;
      display: grid;
      grid-template-columns: repeat(6, minmax(0, 1fr));
      width: min(420px, 100%);
      padding: 4px;
      border-radius: 99px;
      background: rgb(0 0 0 / 0.2);
    }
    div::before {
      content: '';
      position: absolute;
      inset: 4px auto 4px 4px;
      width: calc((100% - 8px) / 6);
      border-radius: 99px;
      background: #fff;
      translate: calc(var(--rang) * 100%) 0;
      transition: translate var(--glisse);
    }
    button {
      position: relative;
      height: 40px;
      padding: 0;
      border: 0;
      border-radius: 99px;
      background: none;
      color: #fff;
      font-size: 14px;
      font-weight: 500;
      transition: color 0.2s;
    }
    button[aria-pressed='true'] {
      color: #18181b;
    }
    button:focus-visible {
      outline-color: #fff;
    }
  `,
})
export class ChoixMois {
  protected readonly service = inject(TransactionsService);
  protected readonly nomMois = nomMois;
  protected readonly rang = computed(() =>
    this.service.moisDisponibles.indexOf(this.service.moisChoisi()),
  );
}
