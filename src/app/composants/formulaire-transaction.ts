import { Component, inject, output } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { dateIso } from '../modeles/mois';
import { CATEGORIES, TypeTransaction } from '../modeles/transaction';
import { TransactionsService } from '../services/transactions.service';

@Component({
  selector: 'app-formulaire-transaction',
  imports: [ReactiveFormsModule],
  templateUrl: './formulaire-transaction.html',
  styleUrl: './formulaire-transaction.css',
})
export class FormulaireTransaction {
  private readonly service = inject(TransactionsService);

  /** Prévient le parent que le formulaire peut se fermer. */
  readonly termine = output<void>();

  protected readonly types: TypeTransaction[] = ['depense', 'revenu'];
  protected readonly categories = CATEGORIES;
  protected readonly dateMax = dateIso(this.service.aujourdhui);
  protected readonly dateMin = `${this.service.moisDisponibles[0]}-01`;

  protected readonly formulaire = inject(FormBuilder).nonNullable.group({
    type: ['depense' as TypeTransaction],
    libelle: ['', [Validators.required, Validators.pattern(/\S/)]],
    montant: [null as number | null, [Validators.required, Validators.min(0.01)]],
    categorie: [CATEGORIES.depense[0]],
    date: [this.dateMax, Validators.required],
  });

  /** Chaque type a ses catégories : on revient à la première quand le type change. */
  protected changerType(type: TypeTransaction): void {
    this.formulaire.patchValue({ type, categorie: CATEGORIES[type][0] });
  }

  protected enErreur(champ: 'libelle' | 'montant' | 'date'): boolean {
    const controle = this.formulaire.controls[champ];
    return controle.touched && (controle.invalid || (champ === 'date' && !this.dateValide()));
  }

  protected envoyer(): void {
    const { type, libelle, montant, categorie, date } = this.formulaire.getRawValue();
    if (this.formulaire.invalid || montant === null || !this.dateValide()) {
      this.formulaire.markAllAsTouched(); // affiche les erreurs
      return;
    }
    this.service.ajouter({
      type,
      libelle: libelle.trim(),
      centimes: Math.round(montant * 100),
      categorie,
      date,
    });
    this.formulaire.controls.libelle.reset();
    this.formulaire.controls.montant.reset();
    this.termine.emit();
  }

  private dateValide(): boolean {
    const { date } = this.formulaire.getRawValue();
    return date >= this.dateMin && date <= this.dateMax;
  }
}
