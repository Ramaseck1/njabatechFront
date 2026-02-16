import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { CartService, CartItem, LivraisonInfo } from '../../services/cart.service';
import { AuthService } from '../../services/auth.service';
import { PaymentService } from '../../services/payment.service';
import { ModalComponent, ModalConfig } from '../modal/modal';
import { Region, Adresse } from '../../services/region.service';
import { CustomPricePipe } from '../produits-details/custom-price.pipe'; // Ajustez le chemin


@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [CommonModule, FormsModule, ModalComponent,CustomPricePipe],
  templateUrl: './cart.html',
  styleUrls: ['./cart.scss']
})
export class CartComponent implements OnInit {
  cartItems: CartItem[] = [];
  loading = false;
  errorMessage = '';
  deliveryAddress = '';
  isMobile = false;
  
  // Régions et adresses
  regions: Region[] = [];
  adresses: Adresse[] = [];
  selectedRegion: Region | null = null;
  selectedAdresse: Adresse | null = null;
   livraisonInfo: LivraisonInfo = { fraisLivraison: 0 };
  
  // Modal properties
  showModal = false;
  modalConfig: ModalConfig = {
    title: '',
    message: '',
    type: 'info'
  };
  
  // Modal pour sélection région/adresse
  showRegionModal = false;
  showAdresseModal = false;
  loadingAdresses = false;

  constructor(
    private router: Router,
    private cartService: CartService,
    public authService: AuthService,
    private paymentService: PaymentService
  ) {}

  ngOnInit(): void {
      window.scrollTo(0, 0);

    this.checkIfMobile();
    this.cartService.cart$.subscribe(items => {
      this.cartItems = items;
    });
    
    this.cartService.livraison$.subscribe(livraison => {
      this.livraisonInfo = livraison;
    });
    
    this.loadRegions();
  }

  checkIfMobile(): void {
    this.isMobile = window.innerWidth <= 767;
    window.addEventListener('resize', () => {
      this.isMobile = window.innerWidth <= 767;
    });
  }

  get totalPrice(): number {
    return this.cartService.getCartTotal();
  }

  get totalWithLivraison(): number {
    return this.cartService.getCartTotalWithLivraison();
  }

  get itemCount(): number {
    return this.cartService.getCartItemCount();
  }

  // Méthodes pour séparer les produits en stock et en rupture de stock
  getInStockItems(): CartItem[] {
    return this.cartItems.filter(item => item.product.stock > 0);
  }

  getOutOfStockItems(): CartItem[] {
    return this.cartItems.filter(item => item.product.stock <= 0);
  }

  // Méthodes pour gérer l'affichage du stock
  getStockStatus(product: any): { status: string; message: string; cssClass: string } {
    if (product.stock <= 0) {
      return {
        status: 'rupture',
        message: 'Rupture de stock',
        cssClass: 'out-of-stock'
      };
    } else if (product.stock <= 5) {
      return {
        status: 'faible',
        message: `Plus que ${product.stock} en stock !`,
        cssClass: 'low-stock'
      };
    } else if (product.stock <= 10) {
      return {
        status: 'limite',
        message: `Stock limité (${product.stock} disponibles)`,
        cssClass: 'limited-stock'
      };
    } else {
      return {
        status: 'disponible',
        message: 'En stock',
        cssClass: 'in-stock'
      };
    }
  }

  canIncreaseQuantity(item: CartItem): boolean {
    return item.quantity < item.product.stock;
  }

  getMaxQuantity(item: CartItem): number {
    return Math.min(item.product.stock, 999); // Limite à 999 pour éviter les abus
  }

  // Méthodes pour la modal
  showModalMessage(title: string, message: string, type: 'success' | 'error' | 'warning' | 'info' = 'info', showConfirmButtons: boolean = false): void {
    this.modalConfig = {
      title,
      message,
      type,
      showConfirmButtons
    };
    this.showModal = true;
  }

  onModalConfirm(): void {
    this.showModal = false;
    
    // Si c'est la modal de connexion requise, rediriger vers la page de connexion
    if (this.modalConfig.title === 'Connexion requise') {
      this.router.navigate(['/login']);
    }
  }

  onModalCancel(): void {
    this.showModal = false;
  }

  onModalClose(): void {
    this.showModal = false;
  }

  updateQuantity(productId: string, newQuantity: number): void {
    this.cartService.updateQuantity(productId, newQuantity);
  }

  removeItem(productId: string): void {
    this.cartService.removeFromCart(productId);
  }

  increaseQuantity(productId: string): void {
    const item = this.cartItems.find(item => item.product.id === productId);
    if (item) {
      // Vérifier si on peut augmenter la quantité
      if (item.quantity >= item.product.stock) {
        this.showModalMessage(
          'Stock insuffisant',
          `Impossible d'ajouter plus de ${item.product.nom}.\nStock disponible : ${item.product.stock}`,
          'warning'
        );
        return;
      }
      this.cartService.updateQuantity(productId, item.quantity + 1);
    }
  }

  decreaseQuantity(productId: string): void {
    const item = this.cartItems.find(item => item.product.id === productId);
    if (item && item.quantity > 1) {
      this.cartService.updateQuantity(productId, item.quantity - 1);
    }
  }

  onQuantityChange(productId: string, event: Event): void {
    const target = event.target as HTMLInputElement;
    const newQuantity = parseInt(target.value, 10);
    if (!isNaN(newQuantity)) {
      const item = this.cartItems.find(item => item.product.id === productId);
      if (item) {
        // Vérifier si la nouvelle quantité ne dépasse pas le stock
        if (newQuantity > item.product.stock) {
          this.showModalMessage(
            'Stock insuffisant',
            `Impossible de commander ${newQuantity} ${item.product.nom}.\nStock disponible : ${item.product.stock}`,
            'warning'
          );
          // Remettre la valeur précédente
          target.value = item.quantity.toString();
          return;
        }
        if (newQuantity < 1) {
          target.value = '1';
          this.updateQuantity(productId, 1);
          return;
        }
        this.updateQuantity(productId, newQuantity);
      }
    }
  }

  // Dans cart.component.ts - Méthode proceedToCheckout modifiée

proceedToCheckout(): void {
  console.log('🔍 Début de proceedToCheckout');
  console.log('🔍 Authentifié:', this.authService.isAuthenticated());
  console.log('🔍 Cart items:', this.cartItems);
  console.log('🔍 Delivery address:', this.deliveryAddress);
  console.log('🔍 Selected adresse:', this.selectedAdresse);
  console.log('🔍 Selected adresse:', this.selectedRegion);
  
  // Vérifier si l'utilisateur est connecté
  if (!this.authService.isAuthenticated()) {
    console.log('⚠️ Utilisateur non authentifié - redirection vers login');
    this.showModalMessage(
      'Connexion requise',
      'Vous devez être connecté pour passer votre commande. Voulez-vous vous connecter maintenant ?',
      'info',
      true
    );
    return;
  }

  if (this.cartItems.length === 0) {
    console.log('❌ Panier vide');
    this.showModalMessage(
      'Panier vide',
      'Votre panier est vide',
      'warning'
    );
    return;
  }

  // Vérification stricte de l'adresse - OBLIGATOIRE
  const hasValidAddress = Boolean(this.selectedAdresse) || ((this.deliveryAddress?.trim().length ?? 0) > 0);
  
  if (!hasValidAddress) {
    console.log('❌ Aucune adresse fournie - commande bloquée');
    this.showModalMessage(
      'Adresse de livraison requise',
      'Vous devez obligatoirement saisir une adresse de livraison avant de pouvoir passer votre commande.\n\n' +
      'Veuillez soit :\n' +
      '• Sélectionner une région et une adresse\n' +
      '• Ou saisir votre adresse manuellement',
      'error'
    );
    return;
  }

  // Vérifier les stocks avant de procéder
  const stockErrors: string[] = [];
  for (const item of this.cartItems) {
    if (item.quantity > item.product.stock) {
      stockErrors.push(`${item.product.nom}: Quantité demandée (${item.quantity}) > Stock disponible (${item.product.stock})`);
    }
    if (item.product.stock <= 0) {
      stockErrors.push(`${item.product.nom}: Rupture de stock`);
    }
  }

  if (stockErrors.length > 0) {
    this.showModalMessage(
      'Problèmes de stock détectés',
      stockErrors.join('\n'),
      'error'
    );
    return;
  }

  // Préparer les données de la commande pour la page payment
  const orderData = {
    // Données de base de la commande
    adresseLivraison: this.selectedAdresse ? 
      `${this.selectedAdresse.nom}${this.selectedAdresse.region ? `, ${this.selectedAdresse.region.nom}` : ''}${this.selectedAdresse.description ? ` - ${this.selectedAdresse.description}` : ''}` : 
      this.deliveryAddress,
    
    produits: this.cartItems.map(item => ({
      produitId: item.product.id,
      quantite: item.quantity,
      prixUnitaire: item.product.prix
    })),
    
    // Informations de livraison
    regionLivraisonId: this.selectedRegion?.id,
    fraisLivraison: this.livraisonInfo.fraisLivraison,
    
    // Totaux calculés
    total: this.totalPrice,
    montant: this.totalPrice,
    totalWithLivraison: this.totalWithLivraison,
    
    // Informations additionnelles pour la page payment
    regionSource: this.getRegionSource(),
    regionDestination: this.selectedRegion,
    adresseDestination: this.selectedAdresse,
    livraisonType: this.getLivraisonType(),
    
    // Métadonnées du panier
    cartItems: this.cartItems, // Pour affichage sur la page payment si nécessaire
    itemCount: this.itemCount,
    
    dateLivraison: new Date().toISOString()
  };

  console.log('🔍 Données de commande préparées:', orderData);

  // Stocker les données dans localStorage pour la page payment
  localStorage.setItem('pendingOrderData', JSON.stringify(orderData));
  
  console.log('✅ Redirection vers la page payment');
  
  // Rediriger directement vers la page de paiement
  this.router.navigate(['/payement-method']);
}

  clearCart(): void {
    if (confirm('Êtes-vous sûr de vouloir vider votre panier ?')) {
      this.cartService.clearCart();
    }
  }

  continueShopping(): void {
    this.router.navigate(['/']);
  }

  navigateToPayement(): void {
    this.router.navigate(['/payement-method']);
  }



  // Méthodes pour les régions et adresses
  loadRegions(): void {
    this.cartService.getRegions().subscribe({
      next: (response) => {
        if (response.success) {
          this.regions = response.data;
        }
      },
      error: (error) => {
        console.error('Erreur lors du chargement des régions:', error);
      }
    });
  }

  openRegionModal(): void {
    this.showRegionModal = true;
  }

  closeRegionModal(): void {
    this.showRegionModal = false;
  }

  selectRegion(region: Region): void {
    this.selectedRegion = region;
    this.selectedAdresse = null;
    this.showRegionModal = false;
    this.loadAdressesForRegion(region.id);
    this.calculateFraisLivraison();
  }

  loadAdressesForRegion(regionId: string): void {
    console.log('🔄 Chargement des adresses pour la région:', regionId);
    this.loadingAdresses = true;
    this.adresses = [];
    
    this.cartService.getAdressesByRegion(regionId).subscribe({
      next: (response) => {
        console.log('✅ Adresses chargées:', response);
        this.loadingAdresses = false;
        
        if (response.success && response.data && response.data.length > 0) {
          this.adresses = response.data;
          console.log('📋 Adresses disponibles:', this.adresses);
          // Ouvrir la modal des adresses seulement après avoir chargé les adresses
          setTimeout(() => {
            this.showAdresseModal = true;
          }, 100);
        } else {
          console.log('⚠️ Aucune adresse trouvée pour cette région');
          this.adresses = [];
          // Afficher un message si aucune adresse n'est disponible
          this.showModalMessage(
            'Aucune adresse disponible',
            'Aucune adresse n\'est disponible pour cette région. Vous pouvez saisir votre adresse manuellement.',
            'info'
          );
        }
      },
      error: (error) => {
        console.error('❌ Erreur lors du chargement des adresses:', error);
        this.loadingAdresses = false;
        this.adresses = [];
        // Afficher un message d'erreur
        this.showModalMessage(
          'Erreur de chargement',
          'Impossible de charger les adresses pour cette région. Vous pouvez saisir votre adresse manuellement.',
          'warning'
        );
      }
    });
  }

  closeAdresseModal(): void {
    this.showAdresseModal = false;
  }

  selectAdresse(adresse: Adresse): void {
    this.selectedAdresse = adresse;
    this.deliveryAddress = `${adresse.nom}${adresse.region ? `, ${adresse.region.nom}` : ''}`;
    if (adresse.description) {
      this.deliveryAddress += ` - ${adresse.description}`;
    }
    this.showAdresseModal = false;
    this.calculateFraisLivraison();
  }

  calculateFraisLivraison(): void {
    if (!this.selectedRegion) return;

    // Récupérer la région du GIE depuis le premier produit du panier
    // En supposant que tous les produits viennent du même GIE
    const firstProduct = this.cartItems[0]?.product;
    if (!firstProduct?.gie?.region?.id) {
      console.warn('Région du GIE non disponible pour le calcul des frais');
      console.log('Produit:', firstProduct);
      // Pour le test, on utilise une région par défaut
      this.calculateFraisLivraisonWithDefaultRegion();
      return;
    }

    const regionSourceId = firstProduct.gie.region.id; // Région du GIE (source)
    const regionDestinationId = this.selectedRegion.id; // Région de livraison (destination)
    const adresseDestinationId = this.selectedAdresse?.id;

    console.log('Calcul frais livraison:', {
      regionSource: firstProduct.gie.region.nom,
      regionDestination: this.selectedRegion.nom,
      regionSourceId,
      regionDestinationId
    });

    this.cartService.calculateFraisLivraison(
      regionSourceId, 
      regionDestinationId, 
      adresseDestinationId
    ).subscribe({
      next: (response) => {
        if (response.success) {
          const livraisonInfo: LivraisonInfo = {
            regionSource: response.data.regionSource,
            regionDestination: response.data.regionDestination,
            adresseDestination: response.data.adresseDestination,
            fraisLivraison: response.data.fraisLivraison
          };
          this.cartService.updateLivraisonInfo(livraisonInfo);
          
          console.log('Frais de livraison calculés:', {
            frais: response.data.fraisLivraison,
            type: regionSourceId === regionDestinationId ? 'Interne' : 'Externe'
          });
        }
      },
      error: (error) => {
        console.error('Erreur lors du calcul des frais de livraison:', error);
        // En cas d'erreur, on utilise un calcul local
        this.calculateFraisLivraisonLocal();
      }
    });
  }

  // Méthode de fallback pour calculer les frais localement
  calculateFraisLivraisonLocal(): void {
    if (!this.selectedRegion) return;

    // Utiliser la première région disponible comme source (pour le test)
    const regionSource = this.regions[0];
    if (!regionSource) return;

    const isInternal = regionSource.id === this.selectedRegion.id;
    const fraisLivraison = isInternal ? regionSource.fraisLivraisonInterne : regionSource.fraisLivraisonExterne;

    const livraisonInfo: LivraisonInfo = {
      regionSource: regionSource,
      regionDestination: this.selectedRegion,
      adresseDestination: this.selectedAdresse || undefined,
      fraisLivraison: fraisLivraison
    };

    this.cartService.updateLivraisonInfo(livraisonInfo);
    console.log('Frais calculés localement:', fraisLivraison, isInternal ? 'Interne' : 'Externe');
  }

  // Méthode pour calculer avec une région par défaut
  calculateFraisLivraisonWithDefaultRegion(): void {
    if (!this.selectedRegion || this.regions.length === 0) return;

    // Utiliser la première région comme source par défaut
    const defaultRegion = this.regions[0];
    const isInternal = defaultRegion.id === this.selectedRegion.id;
    const fraisLivraison = isInternal ? defaultRegion.fraisLivraisonInterne : defaultRegion.fraisLivraisonExterne;

    const livraisonInfo: LivraisonInfo = {
      regionSource: defaultRegion,
      regionDestination: this.selectedRegion,
      adresseDestination: this.selectedAdresse || undefined,
      fraisLivraison: fraisLivraison
    };

    this.cartService.updateLivraisonInfo(livraisonInfo);
    console.log('Frais calculés avec région par défaut:', fraisLivraison);
  }

  // Méthode pour obtenir la région source du GIE
  getRegionSource(): { nom: string; fraisInterne: number; fraisExterne: number } | null {
    const firstProduct = this.cartItems[0]?.product;
    if (firstProduct?.gie?.region) {
      return {
        nom: firstProduct.gie.region.nom,
        fraisInterne: firstProduct.gie.region.fraisLivraisonInterne,
        fraisExterne: firstProduct.gie.region.fraisLivraisonExterne
      };
    }
    return null;
  }

  // Méthode pour vérifier si tous les produits viennent du même GIE
  isSameGIE(): boolean {
    if (this.cartItems.length <= 1) return true;
    
    const firstGIEId = this.cartItems[0]?.product.gieId;
    return this.cartItems.every(item => item.product.gieId === firstGIEId);
  }

  // Méthode pour obtenir le type de livraison (interne/externe)
  getLivraisonType(): string {
    const regionSource = this.getRegionSource();
    if (!regionSource || !this.selectedRegion) return '';
    
    return regionSource.nom === this.selectedRegion.nom ? 'Interne' : 'Externe';
  }

  // Méthode pour vérifier si l'adresse est valide
  hasValidAddress(): boolean {
    return Boolean(this.selectedAdresse) || ((this.deliveryAddress?.trim().length ?? 0) > 0);
  }

  // Méthode pour formater l'adresse affichée
  getFormattedAddress(): string {
    if (this.selectedAdresse) {
      let address = this.selectedAdresse.nom;
      if (this.selectedAdresse.region) {
        address += `, ${this.selectedAdresse.region.nom}`;
      }
      if (this.selectedAdresse.description) {
        address += ` - ${this.selectedAdresse.description}`;
      }
      if (this.selectedAdresse.codePostal) {
        address += ` (${this.selectedAdresse.codePostal})`;
      }
      return address;
    } else if (this.deliveryAddress && this.deliveryAddress.trim().length >= 3) {
      return this.deliveryAddress.trim();
    }
    return 'Aucune adresse valide';
  }
}