import { TestBed } from '@angular/core/testing';
import { App } from './app';
import { TransactionsService } from './services/transactions.service';
import { EurosPipe } from './pipes/euros.pipe';

describe('Mona', () => {
  beforeEach(() => localStorage.clear());

  it('met à jour le bilan quand on ajoute une dépense', () => {
    const service = TestBed.inject(TransactionsService);
    const avant = service.bilan();
    service.ajouter({
      libelle: 'Livre',
      centimes: 1990,
      type: 'depense',
      categorie: 'Autre',
      date: `${service.moisChoisi()}-01`,
    });
    expect(service.bilan().depenses).toBe(avant.depenses + 1990);
    expect(service.bilan().solde).toBe(avant.solde - 1990);
  });

  it('supprime puis restaure une transaction', () => {
    const service = TestBed.inject(TransactionsService);
    const nombre = service.transactionsDuMois().length;
    service.supprimer(service.transactionsDuMois()[0]);
    expect(service.transactionsDuMois().length).toBe(nombre - 1);
    service.annulerSuppression();
    expect(service.transactionsDuMois().length).toBe(nombre);
  });

  it('termine la courbe sur le solde du mois', () => {
    const service = TestBed.inject(TransactionsService);
    expect(service.soldeParJour().at(-1)).toBe(service.bilan().solde);
  });

  it('répartit le solde sur les jours restants, sauf pour un mois passé', () => {
    const service = TestBed.inject(TransactionsService);
    const { solde } = service.bilan();
    const budget = service.budgetParJour();
    if (solde > 0) {
      expect(budget!.centimes * budget!.joursRestants).toBeLessThanOrEqual(solde);
      expect(budget!.joursRestants).toBeGreaterThanOrEqual(1);
    }
    service.moisChoisi.set(service.moisDisponibles[0]);
    expect(service.budgetParJour()).toBeNull();
  });

  it('formate les centimes en euros', () => {
    expect(new EurosPipe().transform(123456).replace(/\s/g, ' ')).toBe('1 234,56 €');
  });

  it('affiche le solde du mois', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    expect(fixture.nativeElement.querySelector('h1').textContent).toMatch(
      /Il te reste|Tu as dépassé/,
    );
  });
});
