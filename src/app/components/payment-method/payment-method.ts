import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
// import { PaymentService } from '../../services/payment.service'; // Temporairement désactivé
import { CartService } from '../../services/cart.service';
import { CustomPricePipe } from '../produits-details/custom-price.pipe'; // Ajustez le chemin


export interface PaymentMethod {
  id: string;
  name: string;
  icon: string;
  description: string;
}

export interface DeliveryOption {
  id: string;
  name: string;
  price: number;
  description: string;
  estimatedTime: string;
}

@Component({
  selector: 'app-payment-method',
  standalone: true,
  imports: [CommonModule, FormsModule,CustomPricePipe],
  templateUrl: './payment-method.html',
  styleUrls: ['./payment-method.scss']
})
// Dans payment-method.component.ts - Logique modifiée

export class PaymentMethodComponent implements OnInit {
  selectedPaymentMethod: string = '';
  selectedDeliveryOption: string = '';
  showOnlinePaymentPopup: boolean = false;
  showSuccessPopup: boolean = false;
  showServiceUnavailablePopup: boolean = false; // Nouveau popup
  loading: boolean = false;
  errorMessage: string = '';
  
  // Données de la commande récupérées depuis le panier
  orderData: any = null;
  cartTotal: number = 0;
  
  paymentMethods: PaymentMethod[] = [
    {
      id: 'online',
      name: 'Paiement en ligne',
      icon: '💳',
      description: 'Payez en ligne avec Wave ou Orange Money'
    },
    {
      id: 'cash',
      name: 'Paiement à la livraison',
      icon: '💰',
      description: 'Payez en espèces lors de la livraison'
    }
  ];

  onlinePaymentProviders = [
    {
      id: 'WAVE',
      name: 'Wave',
      logo: 'https://res.cloudinary.com/dtpvh5zrk/image/upload/v1753962805/produits/pv1qtnjwxgfbvmzzzykd.png',
      color: '#00B8D4',
      disabled: true // Nouveau champ pour désactiver
    },
    {
      id: 'ORANGE_MONEY',
      name: 'Orange Money',
      logo: 'https://res.cloudinary.com/dtpvh5zrk/image/upload/v1753964537/produits/n5ndj9l0yarcvhb3oged.png',
      color: '#FF6900',
      disabled: true // Nouveau champ pour désactiver
    }
  ];

  constructor(
    private router: Router,
    private cartService: CartService
  ) {}

  ngOnInit(): void {
     // Scroll vers le haut au chargement de la page

      window.scrollTo(0, 0);

    // Récupérer les données de la commande depuis localStorage
    const orderDataStr = localStorage.getItem('pendingOrderData');
    if (orderDataStr) {
      this.orderData = JSON.parse(orderDataStr);
      this.cartTotal = this.orderData.total;
      
      console.log('🔍 Données de commande récupérées:', this.orderData);
      console.log('🔍 Total:', this.cartTotal);
      console.log('🔍 Frais de livraison:', this.orderData.fraisLivraison);
      console.log('🔍 Total avec livraison:', this.orderData.totalWithLivraison);
    } else {
      // Si pas de données, rediriger vers le panier
      console.log('❌ Aucune donnée de commande trouvée - redirection vers le panier');
      this.router.navigate(['/cart']);
    }
  }

  get deliveryPrice(): number {
    return this.orderData?.fraisLivraison || 0;
  }

  get totalWithDelivery(): number {
    return this.orderData?.totalWithLivraison || this.cartTotal;
  }

  onPaymentMethodChange(methodId: string): void {
    this.selectedPaymentMethod = methodId;
    
    if (methodId === 'online') {
      this.showOnlinePaymentPopup = true;
    }
  }

  closeOnlinePaymentPopup(): void {
    this.showOnlinePaymentPopup = false;
  }

  // Nouvelle méthode pour gérer le clic sur les providers
  selectOnlineProvider(providerId: string): void {
    const provider = this.onlinePaymentProviders.find(p => p.id === providerId);
    
    // Vérifier si le service est désactivé
    if (provider && provider.disabled) {
      this.showServiceUnavailablePopup = true;
      return;
    }
    
    console.log('🔍 Provider sélectionné:', providerId);
    this.showOnlinePaymentPopup = false;
    this.proceedToPayment(providerId);
  }

  // Nouvelle méthode pour fermer le popup de service indisponible
  closeServiceUnavailablePopup(): void {
    this.showServiceUnavailablePopup = false;
  }

  // Vérifier si un provider est disponible
  isProviderAvailable(providerId: string): boolean {
    const provider = this.onlinePaymentProviders.find(p => p.id === providerId);
    return provider ? !provider.disabled : false;
  }

 // Dans proceedToPayment(), ajoutez ces logs juste avant l'appel API :

proceedToPayment(providerId?: string): void {
  console.log('🔍 Début de proceedToPayment');
  console.log('🔍 orderData complet:', this.orderData);
  console.log('🔍 regionLivraisonId depuis orderData:', this.orderData.regionLivraisonId);
  
  if (!this.orderData) {
    this.errorMessage = 'Aucune donnée de commande disponible';
    return;
  }

  this.loading = true;
  this.errorMessage = '';

  // Déterminer la méthode de paiement
  let methodePaiement = '';
  let referencePaiement = '';

  if (this.selectedPaymentMethod === 'online' && providerId) {
    methodePaiement = providerId;
    referencePaiement = `${providerId}-${Date.now()}`;
  } else if (this.selectedPaymentMethod === 'cash') {
    methodePaiement = 'PAIEMENT_A_LA_LIVRAISON';
    referencePaiement = `CASH-${Date.now()}`;
  }

  // Préparer les données pour l'API backend
  const commandeData = {
    adresseLivraison: this.orderData.adresseLivraison,
    regionLivraisonId: this.orderData.regionLivraisonId,
    produits: this.orderData.produits,
    dateLivraison: this.orderData.dateLivraison,
    fraisLivraison: this.orderData.fraisLivraison,
    methodePaiement: methodePaiement,
    referencePaiement: referencePaiement
  };

  // LOGS DE DÉBOGAGE DÉTAILLÉS
  console.log('🔍 === DÉBOGAGE DONNÉES COMMANDE ===');
  console.log('🔍 adresseLivraison:', commandeData.adresseLivraison);
  console.log('🔍 regionLivraisonId:', commandeData.regionLivraisonId);
  console.log('🔍 Type de regionLivraisonId:', typeof commandeData.regionLivraisonId);
  console.log('🔍 regionLivraisonId est défini:', commandeData.regionLivraisonId !== undefined);
  console.log('🔍 regionLivraisonId est null:', commandeData.regionLivraisonId === null);
  console.log('🔍 fraisLivraison:', commandeData.fraisLivraison);
  console.log('🔍 methodePaiement:', commandeData.methodePaiement);
  console.log('🔍 produits:', commandeData.produits);
  console.log('🔍 commandeData complet:', commandeData);
  console.log('🔍 === FIN DÉBOGAGE ===');

  // Appeler l'API pour créer la commande avec paiement
  this.cartService.createOrder(commandeData).subscribe({
    next: (response) => {
      console.log('✅ Réponse API complète:', response);
      console.log('✅ Commande créée avec ID:', response.data?.id);
      console.log('✅ regionLivraisonId dans la réponse:', response.data?.regionLivraisonId);
      this.loading = false;
      
      // Afficher la modal de succès
      this.showSuccessPopup = true;
      
      // Vider le panier après commande réussie
      this.cartService.clearCart();
      
      // Nettoyer localStorage
      localStorage.removeItem('pendingOrderData');
      
      console.log('🎉 Commande finalisée avec succès');
    },
    error: (error) => {
      console.error('❌ Erreur complète:', error);
      console.error('❌ Erreur message:', error.error?.message);
      console.error('❌ Status:', error.status);
      this.loading = false;
      this.errorMessage = error.error?.message || 'Erreur lors de la création de la commande';
    }
  });
}

  showPaymentSuccess(): void {
    this.showSuccessPopup = true;
  }

  closeSuccessPopup(): void {
    this.showSuccessPopup = false;
    // Redirection vers la page d'accueil après commande réussie
    this.router.navigate(['/commande']);
  }

  canProceed(): boolean {
    return this.selectedPaymentMethod !== '';
  }

  finalizeOrder(): void {
    if (this.canProceed()) {
      if (this.selectedPaymentMethod === 'online') {
        this.showOnlinePaymentPopup = true;
      } else {
        this.proceedToPayment();
      }
    }
  }

  // Méthodes pour l'affichage
  getPaymentMethodName(): string {
    const selectedMethod = this.paymentMethods.find(method => method.id === this.selectedPaymentMethod);
    return selectedMethod ? selectedMethod.name : 'Paiement en ligne';
  }

  getPaymentProviderName(): string {
    if (this.selectedPaymentMethod === 'WAVE') {
      return 'Wave';
    } else if (this.selectedPaymentMethod === 'ORANGE_MONEY') {
      return 'Orange Money';
    } else if (this.selectedPaymentMethod === 'cash') {
      return 'Paiement à la livraison';
    } else {
      return 'Paiement en ligne';
    }
  }

  // Méthode pour retourner au panier
  goBackToCart(): void {
    this.router.navigate(['/cart']);
  }
}