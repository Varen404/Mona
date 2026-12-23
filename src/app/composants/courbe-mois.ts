import { Component, computed, inject, model } from '@angular/core';
import { cleMois, joursDansMois } from '../modeles/mois';
import { TransactionsService } from '../services/transactions.service';
import { EurosPipe } from '../pipes/euros.pipe';

/** L'argent restant, jour après jour. Le survol et les flèches du clavier s'inspirent de « stat-card » (UI Stacks). */
@Component({
  selector: 'app-courbe-mois',
  templateUrl: './courbe-mois.html',
  styleUrl: './courbe-mois.css',
})
export class CourbeMois {
  private readonly service = inject(TransactionsService);

  /** model() : une valeur partagée dans les deux sens avec le composant parent. */
  readonly jourActif = model<number | null>(null);

  protected readonly mois = this.service.moisChoisi;
  protected readonly soldes = this.service.soldeParJour;
  protected readonly nombreJours = computed(() => joursDansMois(this.mois()));
  protected readonly enCours = computed(() => this.mois() === cleMois(this.service.aujourdhui));
  protected readonly reperes = computed(() =>
    [1, 5, 10, 15, 20, 25, 30].filter((jour) => jour <= this.nombreJours()),
  );

  private readonly echelle = computed(() => {
    const bas = Math.min(0, ...this.soldes());
    const haut = Math.max(0, ...this.soldes());
    return { bas, etendue: haut - bas || 1 };
  });

  /** Dans le dessin, un jour mesure 1 de large et la hauteur va de 0 (haut) à 100 (bas). */
  protected readonly passe = computed(() => {
    const marches = this.soldes().map((solde, i) => `V${this.y(solde)}H${i + 1}`);
    return `M0,100${marches.join('')}V100Z`;
  });

  protected readonly avenir = computed(() => {
    const dernier = this.soldes().length;
    return `M${dernier},100V${this.y(this.soldes()[dernier - 1])}H${this.nombreJours()}V100Z`;
  });

  protected y(solde: number): number {
    const { bas, etendue } = this.echelle();
    return Math.round((1 - (solde - bas) / etendue) * 1000) / 10;
  }

  protected x(jour: number): number {
    return ((jour - 0.5) / this.nombreJours()) * 100;
  }

  protected texte(jour: number): string {
    return `${jour} : ${new EurosPipe().transform(this.soldes()[jour - 1])}`;
  }

  protected suivre(e: PointerEvent): void {
    const cadre = (e.currentTarget as HTMLElement).getBoundingClientRect();
    this.choisir(Math.ceil(((e.clientX - cadre.left) / cadre.width) * this.nombreJours()));
  }

  protected clavier(e: KeyboardEvent): void {
    const jour = this.jourActif() ?? this.soldes().length;
    const cibles: Record<string, number> = {
      ArrowLeft: jour - 1,
      ArrowRight: jour + 1,
      Home: 1,
      End: this.soldes().length,
    };
    if (e.key === 'Escape') this.jourActif.set(null);
    if (!(e.key in cibles)) return;
    e.preventDefault();
    this.choisir(cibles[e.key]);
  }

  private choisir(jour: number): void {
    this.jourActif.set(Math.min(Math.max(jour, 1), this.soldes().length));
  }
}
