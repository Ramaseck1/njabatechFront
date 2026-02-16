import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { Product, ProductService } from '../../services/product.service';
import { CartService } from '../../services/cart.service';
import { AuthService } from '../../services/auth.service';
import { CustomPricePipe } from './custom-price.pipe'; // Ajustez le chemin


// Interface GIE simplifiée pour ce composant
interface GIE {
  id: string;
  nom: string;
  email: string;
  description: string;
  adresse?: string;
  telephone?: string;
  logo?: string;
  Annee?: string;
  membre?: number;
  specialite?: string | null;
  statut?: string;
}

@Component({
  selector: 'app-product-details',
  standalone: true,
  imports: [CommonModule,CustomPricePipe],
  templateUrl: './produits-details.html',
  styleUrls: ['./produits-details.scss']
})
export class ProduitsDetails implements OnInit {
  product: Product | null = null;
  gie: GIE | null = null;
  isLoading = true;
  quantity = 1;
  selectedImageIndex = 0;
  additionalImages: string[] = [];

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private productService: ProductService,
    private cartService: CartService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
      window.scrollTo(0, 0);

    const productId = this.route.snapshot.paramMap.get('id');
    console.log('🔍 ID du produit récupéré depuis la route:', productId);
    
    if (productId) {
      this.loadProductDetails(productId);
    } else {
      console.error('❌ Aucun ID de produit trouvé dans la route');
      this.isLoading = false;
    }
  }

  loadProductDetails(productId: string): void {
    console.log('📦 Chargement des détails du produit:', productId);
    
    this.productService.getProductById(productId).subscribe({
      next: (response) => {
        console.log('✅ Réponse complète de l\'API:', response);
        
        if (response.success && response.data) {
          this.product = response.data;
          console.log('✅ Produit chargé:', this.product);
          
          // ✅ CORRECTION: Récupérer directement les données du GIE depuis le produit
          if (this.product.gie) {
            this.gie = this.product.gie;
            console.log('✅ GIE récupéré depuis le produit:', this.gie);
          } else {
            console.warn('⚠️ Aucune donnée GIE trouvée dans le produit');
          }
          
          this.generateAdditionalImages();
        } else {
          console.error('❌ Réponse API invalide:', response);
        }
        
        this.isLoading = false;
      },
      error: (error) => {
        console.error('❌ Erreur lors du chargement du produit:', error);
        this.isLoading = false;
        alert('Impossible de charger les détails du produit. Veuillez réessayer plus tard.');
        this.router.navigate(['/produits']);
      }
    });
  }

  generateAdditionalImages(): void {
    if (this.product?.image) {
      this.additionalImages = [this.product.image];
      console.log('🖼️ Images générées:', this.additionalImages);
    }
  }

  selectImage(index: number): void {
    if (index >= 0 && index < this.additionalImages.length) {
      this.selectedImageIndex = index;
    }
  }

  increaseQuantity(): void {
    if (this.product && this.quantity < this.product.stock) {
      this.quantity++;
    }
  }

  decreaseQuantity(): void {
    if (this.quantity > 1) {
      this.quantity--;
    }
  }

  addToCart(): void {
    if (!this.product) {
      console.error('❌ Aucun produit sélectionné');
      return;
    }

    if (this.isOutOfStock()) {
      alert('Ce produit est en rupture de stock');
      return;
    }

    console.log(`🛒 Ajout au panier: ${this.quantity}x ${this.product.nom}`);
    this.cartService.addToCart(this.product, this.quantity);
    
    const message = `✅ ${this.quantity} ${this.product.nom} ajouté(s) au panier !`;
    console.log(message);
  }

  buyNow(): void {
    if (!this.product) return;

    if (!this.authService.isAuthenticated()) {
      console.log('🔐 Redirection vers la page de connexion pour l\'achat');
      this.router.navigate(['/auth/login'], { 
        queryParams: { returnUrl: `/produits-details/${this.product.id}` } 
      });
      return;
    }

    console.log('🛒 Achat immédiat du produit');
    this.addToCart();
    this.router.navigate(['/cart']);
  }

  goBack(): void {
    console.log('⬅️ Retour à la page précédente');
    window.history.back();
  }

  isOutOfStock(): boolean {
    return this.product ? this.product.stock === 0 : true;
  }

  isLowStock(): boolean {
    return this.product ? this.product.stock < 10 && this.product.stock > 0 : false;
  }

  getStockStatus(): string {
    if (!this.product) return 'Indisponible';
    
    if (this.product.stock === 0) {
      return 'Rupture de stock';
    } else if (this.product.stock < 10) {
      return `Plus que ${this.product.stock} en stock`;
    } else {
      return 'En stock';
    }
  }

  contactGie(): void {
    if (this.gie?.telephone) {
      const phoneNumber = this.gie.telephone.replace(/\D/g, '');
      const whatsappUrl = `https://wa.me/${phoneNumber}`;
      window.open(whatsappUrl, '_blank');
      console.log('💬 Chat WhatsApp ouvert pour le GIE:', phoneNumber);
    }
  }

  emailGie(): void {
    if (this.gie?.email) {
      console.log('✉️ Email au GIE:', this.gie.email);
      window.open(`mailto:${this.gie.email}`);
    }
  }

  getGieStatusBadge(): { label: string; class: string } {
    if (!this.gie?.statut) return { label: 'Actif', class: 'badge-success' };
    
    switch (this.gie.statut) {
      case 'ACTIF':
        return { label: 'Actif', class: 'badge-success' };
      case 'INACTIF':
        return { label: 'Inactif', class: 'badge-secondary' };
      case 'SUSPENDU':
        return { label: 'Suspendu', class: 'badge-warning' };
      default:
        return { label: 'Actif', class: 'badge-success' };
    }
  }

  getGieCreationYear(): string {
    if (!this.gie?.Annee) return 'N/A';
    const date = new Date(this.gie.Annee);
    return date.getFullYear().toString();
  }
}