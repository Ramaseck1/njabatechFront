// client-orders-history.component.ts
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CartService } from '../../services/cart.service';
import { AuthService } from '../../services/auth.service';
import { Router } from '@angular/router';

export interface OrderItem {
  id: string;
  nom: string;
  quantite: number;
  prixUnitaire: number;
}
export interface Product {
  id: string;
  nom: string;
  prix: number;
  description: string;
  image: string;
  quantite: string;
  statut: string;
  stock: number;
}

export interface PanierProduit {
  id: string;
  commandeId: string;
  produitId: string;
  quantite: number;
  prixUnitaire: number;
  produit: Product;
  statutGIE: string;
}

export interface ClientOrder {
  id: string;
  numero: string;
  dateCommande: string;
  statut: 'EN_ATTENTE' | 'CONFIRMEE' | 'EN_PREPARATION' | 'EN_LIVRAISON' | 'LIVREE' | 'ANNULEE';
  montant: number;
  adresseLivraison: string;
  fraisLivraison: number;
  panierProduits: PanierProduit[]; // Changé de produits à panierProduits
}

export interface ClientOrder {
  id: string;
  numero: string;
  dateCommande: string;
  statut: 'EN_ATTENTE' | 'CONFIRMEE' | 'EN_PREPARATION' | 'EN_LIVRAISON' | 'LIVREE' | 'ANNULEE';
  montant: number;
  adresseLivraison: string;
  fraisLivraison: number; // Ajout du champ frais de livraison
  produits: OrderItem[];
}

@Component({
  selector: 'app-client-orders-history',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './commande.html',
  styleUrls: ['./commande.scss']
})
export class ClientOrdersHistoryComponent implements OnInit {
  orders: ClientOrder[] = [];
  filteredOrders: ClientOrder[] = [];
  selectedStatus: string = 'all';
  searchTerm: string = '';
  loading = true;
  error = '';

  statusOptions = [
    { value: 'all', label: 'Toutes mes commandes', icon: '📦' },
    { value: 'EN_ATTENTE', label: 'En attente', icon: '⏳' },
    { value: 'CONFIRMEE', label: 'Confirmées', icon: '✅' },
    { value: 'EN_PREPARATION', label: 'En préparation', icon: '👨‍🍳' },
    { value: 'EN_LIVRAISON', label: 'En livraison', icon: '🚚' },
    { value: 'LIVREE', label: 'Livrées', icon: '✅' },
    { value: 'ANNULEE', label: 'Annulées', icon: '❌' }
  ];

  constructor(
    private cartService: CartService,
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    if (!this.authService.isAuthenticated()) {
      this.router.navigate(['/login']);
      return;
    }
    this.loadClientOrders();
  }

  loadClientOrders(): void {
    this.loading = true;
    this.error = '';

    this.cartService.getUserOrders().subscribe({
      next: (response) => {
        console.log('Orders loaded:', response);
        this.orders = response.data || [];
        this.filteredOrders = [...this.orders];
        this.filterOrders();
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading orders:', error);
        this.error = 'Erreur lors du chargement des commandes';
        this.loading = false;
        
        if (error.status === 401) {
          this.authService.logout();
          this.router.navigate(['/login']);
        }
      }
    });
  }

  onStatusChange(): void {
    this.filterOrders();
  }

  onSearchChange(): void {
    this.filterOrders();
  }

  filterOrders(): void {
    let filtered = [...this.orders];

    // Filtrer par statut
    if (this.selectedStatus !== 'all') {
      filtered = filtered.filter(order => order.statut === this.selectedStatus);
    }

    // Filtrer par terme de recherche
    if (this.searchTerm.trim()) {
      const searchLower = this.searchTerm.toLowerCase();
      filtered = filtered.filter(order => 
        order.numero.toLowerCase().includes(searchLower) ||
        order.produits.some(item => item.nom.toLowerCase().includes(searchLower))
      );
    }

    // Trier par date (plus récent en premier)
    filtered.sort((a, b) => new Date(b.dateCommande).getTime() - new Date(a.dateCommande).getTime());

    this.filteredOrders = filtered;
  }

  getStatusInfo(status: string): { color: string; label: string } {
    const statusMap: { [key: string]: { color: string; label: string } } = {
      'EN_ATTENTE': { color: '#ffc107', label: 'En attente' },
      'CONFIRMEE': { color: '#17a2b8', label: 'Confirmée' },
      'EN_PREPARATION': { color: '#fd7e14', label: 'En préparation' },
      'EN_LIVRAISON': { color: '#6f42c1', label: 'En livraison' },
      'LIVREE': { color: '#28a745', label: 'Livrée' },
      'ANNULEE': { color: '#dc3545', label: 'Annulée' }
    };
    return statusMap[status] || { color: '#6c757d', label: status };
  }

  handleReorder(order: ClientOrder): void {
    console.log('Recommander la commande:', order.numero);
    // Logique pour recommander - rediriger vers le panier avec les articles
    // this.router.navigate(['/cart'], { state: { items: order.produits } });
  }

  handleViewDetails(order: ClientOrder): void {
    console.log('Voir détails de la commande:', order.numero);
    // Logique pour afficher les détails - ouvrir un modal ou une nouvelle page
    // this.router.navigate(['/order-details', order.id]);
  }

  getTotalOrdersCount(): number {
    return this.orders.length;
  }

  getDeliveredOrdersCount(): number {
    return this.orders.filter(order => order.statut === 'LIVREE').length;
  }

  getPendingOrdersCount(): number {
    return this.orders.filter(order => order.statut === 'EN_ATTENTE').length;
  }

   getSubTotal(order: ClientOrder): number {
    return order.panierProduits.reduce((total, item) => 
      (total) + (item.prixUnitaire * item.quantite), 0
    );
  }
    getSubTotals(order: ClientOrder): number {
    return order.panierProduits.reduce((total, item) => 
      (order.fraisLivraison ) + (item.prixUnitaire * item.quantite), 0
    );
  }


  // Calculer le total d'un item
  getItemTotal(item: PanierProduit): number {
    return item.prixUnitaire * item.quantite;
  }

  // Vérifier si la commande a des frais de livraison
  hasFraisLivraison(order: ClientOrder): boolean {
    return !!(order.fraisLivraison && order.fraisLivraison > 0);
  }

  formatDate(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }
}