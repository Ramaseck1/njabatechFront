// custom-price.pipe.ts
import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'customPrice',
  standalone: true
})
export class CustomPricePipe implements PipeTransform {
  transform(value: number | string): string {
    if (value == null) return '0';
    
    // Convertir en nombre si c'est une chaîne
    const numValue = typeof value === 'string' ? parseFloat(value) : value;
    
    // Arrondir à l'entier le plus proche
    const rounded = Math.round(numValue);
    
    // Convertir en chaîne et ajouter des espaces tous les 3 chiffres
    return rounded.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  }
}