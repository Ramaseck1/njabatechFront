import { Component, OnInit } from '@angular/core';
import { ProductCardComponent } from '../product-card/product-card';
import { CommonModule } from '@angular/common';
import { ProductService, Product } from '../../services/product.service';
import { AuthService } from '../../services/auth.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-product-list',
  standalone: true,
  imports: [CommonModule, ProductCardComponent],
  templateUrl: './product-list.html',
  styleUrls: ['./product-list.scss']
})
export class ProductListComponent implements OnInit {
  products: Product[] = [];
  loading = true;
  error = '';

  constructor(
    private productService: ProductService,
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadProducts();
  }

  loadProducts(): void {
    this.loading = true;
    this.error = '';

    // Utiliser directement la route /produits qui devrait être publique
    this.productService.getProductsWithoutAuth().subscribe({
      next: (response) => {
        this.products = response.data.produits || [];
        this.loading = false;
        console.log('Products loaded:', this.products);
      },
      error: (error) => {
        console.error('Error loading products:', error);
        this.loading = false;
        this.error = 'Erreur lors du chargement des produits';
        this.loadFallbackProducts();
      }
    });
  }

  // Méthode de fallback si l'API ne fonctionne pas
  private loadFallbackProducts(): void {
    this.products = [
     /*  { 
        id: '1',
        nom: 'Huile de cuisine', 
        prix: 2500, 
        stock: 50,
        description: 'Huile de qualité supérieure',
        image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQQigVsApr5RkNF9RLD326eeAb-mNn_A-Ucvw&s',
        statut: 'DISPONIBLE',
        gieId: 'fallback',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      { 
        id: '2',
        nom: 'Spaghetti', 
        prix: 1000, 
        stock: 100,
        description: 'Pâtes italiennes authentiques',
        image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQQigVsApr5RkNF9RLD326eeAb-mNn_A-Ucvw&s',
        statut: 'DISPONIBLE',
        gieId: 'fallback',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      { 
        id: '3',
        nom: 'Farine de blé', 
        prix: 2000, 
        stock: 75,
        description: 'Farine de première qualité',
        image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQQigVsApr5RkNF9RLD326eeAb-mNn_A-Ucvw&s',
        statut: 'DISPONIBLE',
        gieId: 'fallback',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      } */
    ];
  }
}