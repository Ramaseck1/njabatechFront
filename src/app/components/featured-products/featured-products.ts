import { Component } from '@angular/core';
import { ProductCardComponent } from '../product-card/product-card';
import { CommonModule } from '@angular/common';
import { Product } from '../../services/product.service';

@Component({
  selector: 'app-featured-products',
  standalone: true,
  imports: [CommonModule, ProductCardComponent],
  templateUrl: './featured-products.html',
  styleUrls: ['./featured-products.scss']
})
export class FeaturedProductsComponent {
  products: Product[] = [
    {
      id: '1',
      nom: 'Lait en poudre',
      quantite: 'Lait en poudre',
      prix: 3000,
      stock: 50,
      image: 'assets/images/lait.png',
      description: 'Lait en poudre de qualité supérieure',
      statut: 'DISPONIBLE',
      gieId: 'featured',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }
  ];
}
