import { Component, computed, inject, linkedSignal } from '@angular/core';
import { ChoixMois } from './composants/choix-mois';
import { CourbeMois } from './composants/courbe-mois';
import { DepensesCategories } from './composants/depenses-categories';
import { FormulaireTransaction } from './composants/formulaire-transaction';
import { HistoriqueMensuel } from './composants/historique-mensuel';
import { ListeTransactions } from './composants/liste-transactions';
import { NombreAnime } from './composants/nombre-anime';
import { environnement } from '../environnement';
import { nomMois } from './modeles/mois';
import { EurosPipe } from './pipes/euros.pipe';
import { TransactionsService } from './services/transactions.service';

/** Composant racine : il assemble les autres et leur fait partager le jour survolé et la catégorie choisie. */
@Component({
  selector: 'app-root',
  imports: [
    ChoixMois,
    CourbeMois,
    DepensesCategories,
    EurosPipe,
    FormulaireTransaction,
    HistoriqueMensuel,
    ListeTransactions,
    NombreAnime,
  ],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  protected readonly service = inject(TransactionsService);
  protected readonly demo = environnement.demo;
  protected readonly bilan = this.service.bilan;

  // linkedSignal() : modifiable, mais remis à zéro quand le mois change.
  protected readonly jourActif = linkedSignal<string, number | null>({
    source: this.service.moisChoisi,
    computation: () => null,
  });
  protected readonly categorie = linkedSignal<string, string | null>({
    source: this.service.moisChoisi,
    computation: () => null,
  });

  /** Le solde du jour survolé, sinon celui du mois. */
  protected readonly solde = computed(() => {
    const jour = this.jourActif();
    return jour === null ? this.bilan().solde : this.service.soldeParJour()[jour - 1];
  });

  protected readonly phrase = computed(() => {
    const mois = nomMois(this.service.moisChoisi());
    const jour = this.jourActif();
    const positif = this.solde() >= 0;
    if (jour === null) return positif ? `Il te reste en ${mois}` : `Tu as dépassé en ${mois} de`;
    const date = `Le ${jour === 1 ? '1er' : jour} ${mois},`;
    return positif ? `${date} il te restait` : `${date} tu avais dépassé de`;
  });

  protected readonly transactionsDuJour = computed(() =>
    this.service.transactionsDuMois().filter((t) => Number(t.date.slice(8)) === this.jourActif()),
  );

  protected readonly epargne = computed(() => {
    const taux = this.bilan().tauxEpargne;
    return taux !== null && taux > 0 ? ` : ${Math.round(taux * 100)} % mis de côté` : '';
  });

  protected readonly absolu = Math.abs;

  /** Un clic sur le fond sombre a pour cible le dialogue lui-même, pas son contenu. */
  protected fermerSiFond(evenement: Event, dialogue: HTMLDialogElement): void {
    if (evenement.target === dialogue) dialogue.close();
  }
}
