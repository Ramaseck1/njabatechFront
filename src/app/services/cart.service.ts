import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { Product } from './product.service';
import { AuthService } from './auth.service';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { getApiUrl } from '../config/api.config';
import { Region, Adresse, RegionService } from './region.service';

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface OrderRequest {
  adresseLivraison: string;
  regionLivraisonId: string;
  fraisLivraison?: number;
  dateLivraison?: string;
  
  produits: Array<{
    produitId: string;
    quantite: number;
    prixUnitaire: number;
  }>;
  
  // Nouvelles propriétés pour le paiement
  methodePaiement?: string;
  referencePaiement?: string;
}

export interface LivraisonInfo {
  regionSource?: Region;
  regionDestination?: Region;
  adresseDestination?: Adresse;
  fraisLivraison: number;
}

export interface Order {
  id: string;
  numero: string;
  montant: number;
  statut: string;
  dateCommande: string;
  adresseLivraison: string;
  regionLivraisonId: string;
  produits: CartItem[];
}

@Injectable({
  providedIn: 'root'
})
export class CartService {
  private readonly API_URL = getApiUrl();
  private cartItems = new BehaviorSubject<CartItem[]>(this.getStoredCart());
  private livraisonInfo = new BehaviorSubject<LivraisonInfo>({ fraisLivraison: 0 });
  
  public cart$ = this.cartItems.asObservable();
  public livraison$ = this.livraisonInfo.asObservable();

  constructor(
    private authService: AuthService,
    private http: HttpClient,
    private regionService: RegionService
  ) {}

  addToCart(product: Product, quantity: number = 1): void {
    const currentItems = this.cartItems.value;
    const existingItem = currentItems.find(item => item.product.id === product.id);

    if (existingItem) {
      existingItem.quantity += quantity;
    } else {
      currentItems.push({ product, quantity });
    }

    this.updateCart(currentItems);
  }

  removeFromCart(productId: string): void {
    const currentItems = this.cartItems.value;
    const updatedItems = currentItems.filter(item => item.product.id !== productId);
    this.updateCart(updatedItems);
  }

  updateQuantity(productId: string, quantity: number): void {
    const currentItems = this.cartItems.value;
    const item = currentItems.find(item => item.product.id === productId);
    
    if (item) {
      if (quantity <= 0) {
        this.removeFromCart(productId);
      } else {
        item.quantity = quantity;
        this.updateCart(currentItems);
      }
    }
  }

  clearCart(): void {
    this.updateCart([]);
  }

  getCartItems(): CartItem[] {
    return this.cartItems.value;
  }

  getCartTotal(): number {
    return this.cartItems.value.reduce((total, item) => {
      return total + (item.product.prix * item.quantity);
    }, 0);
  }

  getCartTotalWithLivraison(): number {
    const subtotal = this.getCartTotal();
    const fraisLivraison = this.livraisonInfo.value.fraisLivraison;
    return subtotal + fraisLivraison;
  }

  // Méthodes pour la livraison
  getLivraisonInfo(): LivraisonInfo {
    return this.livraisonInfo.value;
  }

  updateLivraisonInfo(livraisonInfo: LivraisonInfo): void {
    this.livraisonInfo.next(livraisonInfo);
  }

  calculateFraisLivraison(
    regionSourceId: string, 
    regionDestinationId: string, 
    adresseDestinationId?: string
  ): Observable<any> {
    return this.regionService.calculateFraisLivraison(
      regionSourceId, 
      regionDestinationId, 
      adresseDestinationId
    );
  }

  getRegions(): Observable<any> {
    return this.regionService.getRegions();
  }

  getAdressesByRegion(regionId: string): Observable<any> {
    return this.regionService.getAdressesByRegion(regionId);
  }

  getCartItemCount(): number {
    return this.cartItems.value.reduce((count, item) => count + item.quantity, 0);
  }

  private updateCart(items: CartItem[]): void {
    this.cartItems.next(items);
    this.storeCart(items);
  }

  private storeCart(items: CartItem[]): void {
    localStorage.setItem('cart', JSON.stringify(items));
  }

  private getStoredCart(): CartItem[] {
    const stored = localStorage.getItem('cart');
    return stored ? JSON.parse(stored) : [];
  }

  // Méthodes pour les commandes
  createOrder(orderData: OrderRequest): Observable<any> {
    const headers = this.getAuthHeaders();
    return this.http.post(`${this.API_URL}/commandes/compay`, orderData, { headers });
  }

  getUserOrders(): Observable<any> {
    const headers = this.getAuthHeaders();
    return this.http.get(`${this.API_URL}/commandes/mes-commandes-client`, { headers });
  }

  private getAuthHeaders(): HttpHeaders {
    const token = this.authService.getToken();
    if (!token) {
      throw new Error('Token d\'authentification requis');
    }
    return new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    });
  }
} 