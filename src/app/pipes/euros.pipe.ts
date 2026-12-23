import { Pipe, PipeTransform } from '@angular/core';

/** Dans un template : {{ 123456 | euros }} affiche « 1 234,56 € ». */
@Pipe({ name: 'euros' })
export class EurosPipe implements PipeTransform {
  transform(centimes: number, decimales = 2): string {
    return (centimes / 100).toLocaleString('fr-FR', {
      style: 'currency',
      currency: 'EUR',
      minimumFractionDigits: decimales,
      maximumFractionDigits: decimales,
    });
  }
}
