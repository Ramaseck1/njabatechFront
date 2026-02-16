// product-card.component.ts
import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Product } from '../../services/product.service';
import { CartService } from '../../services/cart.service';
import { AuthService } from '../../services/auth.service';
import { AvisService, CreateAvisRequestProduit } from '../../services/avis.service';
import { Router } from '@angular/router';
import { CustomPricePipe } from '../produits-details/custom-price.pipe'; // Ajustez le chemin


@Component({
  selector: 'app-product-card',
  standalone: true,
  imports: [CommonModule, FormsModule,CustomPricePipe],
  templateUrl: './product-card.html',
  styleUrls: ['./product-card.scss']
})
export class ProductCardComponent {
  @Input() product!: Product;
  @Output() reviewAdded = new EventEmitter<void>();
  
  averageRating: number = 0; // moyenne des avis du produit

ngOnInit() {
  this.loadProductReviews();
}
  errorMessage = '';
  isLoading = false;
  successMessage = '';
  rating = 0; // Simple variable pour la note

  constructor(
    private cartService: CartService,
    private authService: AuthService,
    private avisService: AvisService,
    private router: Router
  ) {}

  getProductName(): string {
    return this.product?.nom || 'Nom non disponible';
  }

  getProductPrice(): number {
    return this.product?.prix || 0;
  }

  getProductImage(): string {
    return this.product?.image || 'https://via.placeholder.com/200x200?text=Image+non+disponible';
  }

  getProductDescription(): string {
    return this.product?.description || 'Aucune description disponible';
  }

  getStockStatus(): string {
    if (this.product?.stock === 0) {
      return 'Rupture de stock';
    } else if (this.product && this.product.stock < 10) {
      return `Plus que ${this.product.stock} en stock`;
    } else {
      return 'En stock';
    }
  }

  isLowStock(): boolean {
    return this.product && this.product.stock < 10 && this.product.stock > 0;
  }

  isOutOfStock(): boolean {
    return this.product?.stock === 0;
  }

  addToCart(event?: Event): void {
    if (event) {
      event.stopPropagation();
    }
    
    if (this.isOutOfStock()) {
      alert('Ce produit est en rupture de stock');
      return;
    }

    this.cartService.addToCart(this.product, 1);
    const productName = this.getProductName();
    console.log(`✅ ${productName} ajouté au panier`);

    if (!this.authService.isAuthenticated()) {
      console.log('ℹ️ Produit ajouté au panier. La connexion sera demandée au moment de la commande.');
    }
  }

  viewProductDetails(event?: Event): void {
    if (event) {
      event.stopPropagation();
    }
    
    if (!this.product?.id) {
      console.error('❌ ID du produit manquant');
      return;
    }
    
    this.router.navigate(['/produits-details', this.product.id])
      .catch(error => console.error('❌ Erreur lors de la navigation:', error));
  }

  onKeydown(event: KeyboardEvent): void {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      this.viewProductDetails();
    }
  }

  private loadProductReviews(): void {
  if (!this.product?.id) {
    console.warn('❌ Impossible de charger les avis : ID produit manquant.');
    return;
  }

  this.avisService.getAvisByProduit(this.product.id).subscribe({
    next: (response) => {
      if (response.success) {
this.averageRating = response.average as number;
        console.log(`⭐ Moyenne actuelle du produit ${this.product.nom}:`, this.averageRating);
      }
    },
    error: (error) => {
      console.error('❌ Erreur lors du chargement des avis:', error);
    }
  });
}

  /**
   * Soumettre un avis pour ce produit (seulement rating, pas de commentaire)
   */
  submitReviewProduit(event?: Event): void {
    if (event) {
      event.stopPropagation();
    }

    // Vérifier l'authentification
    if (!this.authService.isAuthenticated()) {
      this.errorMessage = 'Vous devez être connecté pour laisser un avis.';
      return;
    }

    // Vérifier qu'une note a été sélectionnée
    if (this.rating === 0) {
      this.errorMessage = 'Veuillez sélectionner une note.';
      return;
    }

    // Vérifier que le produit a un ID
    if (!this.product?.id) {
      this.errorMessage = 'Erreur: ID du produit manquant.';
      return;
    }

    
    this.isLoading = true;
    this.errorMessage = '';
    this.successMessage = '';

    // Préparer les données avec seulement rating et produitId
    const avisDataProduit: CreateAvisRequestProduit = {
      rating: this.rating,
produitId: this.product.id    };

    console.log('📤 Envoi de l\'avis:', avisDataProduit);

    this.avisService.createAvisproduit(avisDataProduit).subscribe({
      next: (response) => {
        console.log('✅ Réponse du serveur:', response);
        if (response.success) {
          this.successMessage = 'Merci pour votre avis !';
          
          // Réinitialiser la note
          this.rating = 0;
          
          // Notifier le composant parent
          this.reviewAdded.emit();
          
            this.loadProductReviews();

          // Masquer le message de succès après 3 secondes
          setTimeout(() => {
            this.successMessage = '';
          }, 3000);
        }
        this.isLoading = false;
      },
      error: (error) => {
        console.error('❌ Erreur:', error);
        this.errorMessage = error.error?.message || 'Erreur lors de l\'envoi de votre avis.';
        this.isLoading = false;
      }
    });
  }

  /**
   * Définir la note (étoiles)
   */
  setRating(value: number, event?: Event): void {
    if (event) {
      event.stopPropagation();
    }
    this.rating = value;
    console.log(`⭐ Note définie à: ${value}`);
  }

  onImageClick(event: Event): void {
    this.viewProductDetails(event);
  }

  onDetailsClick(event: Event): void {
    this.viewProductDetails(event);
  }
}