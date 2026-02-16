import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthService } from './auth.service';
import { getApiUrl } from '../config/api.config';

export interface Product {
  id: string;
  nom: string;
  quantite: string;
  description?: string;
  prix: number;
  stock: number;
  image?: string;
  categorie?: {
    id: string;
    nom: string;
    description?: string;
    conservation?: string;
    couleur?: string;
    image?: string;
  };
  origine?: string;
  conservation?: string;
  categorieId?: string;
  statut: 'DISPONIBLE' | 'RUPTURE' | 'HORS_STOCK';
  gieId: string;
  
  // ✅ CORRECTION: Structure du GIE correspondant à la réponse backend
  gie?: {
    id: string;
    nom: string;
    email: string;
    description: string;
    adresse?: string;
    telephone?: string;
    logo?: string;
    Annee?: string; // Date au format ISO string
    membre?: number;
    specialite?: string | null;
    statut?: string;
    regionId?: string;
    region?: {
      id: string;
      nom: string;
      fraisLivraisonInterne: number;
      fraisLivraisonExterne: number;
    };
  };
  
  createdAt: string;
  updatedAt: string;
  discount?: number;
}

export interface ProductsResponse {
  success: boolean;
  message: string;
  data: {
    produits: Product[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      pages: number;
    };
  };
}

@Injectable({
  providedIn: 'root'
})
export class ProductService {
  private readonly API_URL = getApiUrl();

  constructor(
    private http: HttpClient,
    private authService: AuthService
  ) {}

  private getAuthHeaders(): HttpHeaders {
    const token = this.authService.getToken();
    if (token) {
      return new HttpHeaders({
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      });
    }
    return new HttpHeaders({
      'Content-Type': 'application/json'
    });
  }

  getPublicProducts(): Observable<ProductsResponse> {
    return this.http.get<ProductsResponse>(`${this.API_URL}/produits/public`);
  }

  getProductsWithoutAuth(): Observable<ProductsResponse> {
    return this.http.get<ProductsResponse>(`${this.API_URL}/produits`);
  }

  getProducts(): Observable<ProductsResponse> {
    const headers = this.getAuthHeaders();
    return this.http.get<ProductsResponse>(`${this.API_URL}/produits`, { headers });
  }

  getProductById(id: string): Observable<{ success: boolean; data: Product; message: string }> {
    console.log('🌐 Récupération publique du produit:', id);
    return this.http.get<{ success: boolean; data: Product; message: string }>(
      `${this.API_URL}/produits/${id}`
    );
  }

  getPublicProductById(id: string): Observable<{ success: boolean; data: Product }> {
    console.log('🌐 Récupération publique du produit (alternative):', id);
    return this.http.get<{ success: boolean; data: Product }>(
      `${this.API_URL}/produits/public/${id}`
    );
  }

  createOrder(orderData: any): Observable<any> {
    const headers = this.getAuthHeaders();
    return this.http.post(`${this.API_URL}/commandes`, orderData, { headers });
  }

  getUserOrders(): Observable<any> {
    const headers = this.getAuthHeaders();
    return this.http.get(`${this.API_URL}/commandes`, { headers });
  }
}