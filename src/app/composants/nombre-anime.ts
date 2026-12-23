import { Component, computed, input } from '@angular/core';
import { EurosPipe } from '../pipes/euros.pipe';

/**
 * Un montant dont les chiffres roulent quand il change.
 * Chaque chiffre est une colonne de 0 à 9 que l'on fait glisser à la bonne hauteur.
 * D'après « rolling-number » de UI Stacks.
 */
@Component({
  selector: 'app-nombre-anime',
  template: `
    <span class="lecteur">{{ texte() }}</span>
    <span class="chiffres" aria-hidden="true" [class.direct]="direct()">
      @for (c of caracteres(); track c.rang) {
        @if (c.chiffre === null) {
          <span class="signe">{{ c.texte }}</span>
        } @else {
          <span class="fenetre">
            <span class="colonne" [style.translate]="'0 ' + -c.chiffre * 10 + '%'">
              @for (n of zeroANeuf; track n) {
                <span>{{ n }}</span>
              }
            </span>
          </span>
        }
      }
    </span>
  `,
  styles: `
    .chiffres {
      display: inline-flex;
      line-height: 1.1;
    }
    .signe {
      white-space: pre;
    }
    .fenetre {
      height: 1.1em;
      overflow-y: clip;
      font-variant-numeric: tabular-nums;
    }
    .colonne {
      display: block;
      transition: translate 0.6s cubic-bezier(0.22, 1, 0.36, 1);
    }
    .colonne > span {
      display: block;
      height: 1.1em;
      text-align: center;
    }
    .direct .colonne {
      transition: none;
    }
  `,
})
export class NombreAnime {
  readonly centimes = input.required<number>();
  /** Vrai pendant le survol de la courbe : le montant doit suivre le doigt sans retard. */
  readonly direct = input(false);

  protected readonly zeroANeuf = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
  protected readonly texte = computed(() => new EurosPipe().transform(this.centimes()));

  /** On numérote depuis la droite : les centimes restent les centimes quand le nombre s'allonge. */
  protected readonly caracteres = computed(() =>
    [...this.texte()].map((texte, i, tous) => ({
      texte,
      rang: tous.length - i,
      chiffre: /\d/.test(texte) ? Number(texte) : null,
    })),
  );
}
