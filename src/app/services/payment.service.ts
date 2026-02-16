import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { AuthService } from './auth.service';
import { getApiUrl } from '../config/api.config';

export interface PaymentRequest {
  commandeId: string;
  montant: number;
  methode: string;
  reference?: string;
}

export interface OrderRequest {
  adresseLivraison: string;
  regionLivraisonId: string;
  produits: Array<{
    produitId: string;
    quantite: number;
    prixUnitaire: number;
  }>;
  dateLivraison?: string;
}

@Injectable({
  providedIn: 'root'
})
export class PaymentService {
  private API_URL = getApiUrl();

  constructor(
    private http: HttpClient,
    private authService: AuthService
  ) {}

  private getAuthHeaders(): HttpHeaders {
    const token = this.authService.getToken();
    if (!token) {
      throw new Error('Token d\'authentification manquant');
    }
    return new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    });
  }

  private handleError(error: HttpErrorResponse) {
    console.error('Erreur HTTP:', error);
    
    let errorMessage = 'Une erreur est survenue';
    
    if (error.error instanceof ErrorEvent) {
      // Erreur côté client
      errorMessage = `Erreur: ${error.error.message}`;
    } else {
      // Erreur côté serveur
      errorMessage = error.error?.message || 
                    error.error?.error || 
                    `Erreur ${error.status}: ${error.statusText}`;
    }
    
    return throwError(() => new Error(errorMessage));
  }

  // Créer une commande
  createOrder(orderData: OrderRequest): Observable<any> {
    const headers = this.getAuthHeaders();
    console.log('Création commande avec:', orderData);
    
    return this.http.post(`${this.API_URL}/commandes`, orderData, { headers })
      .pipe(catchError(this.handleError));
  }

  // Créer un paiement pour une commande existante
  createPayment(paymentData: PaymentRequest): Observable<any> {
    const headers = this.getAuthHeaders();
    console.log('Création paiement avec:', paymentData);
    console.log('Headers:', headers);
    
    return this.http.post(`${this.API_URL}/paiements`, paymentData, { headers })
      .pipe(catchError(this.handleError));
  }

  // Vérifier si une commande existe
  getOrder(orderId: string): Observable<any> {
    const headers = this.getAuthHeaders();
    return this.http.get(`${this.API_URL}/commandes/${orderId}`, { headers })
      .pipe(catchError(this.handleError));
  }

  // Obtenir les détails d'un paiement
  getPayment(paymentId: string): Observable<any> {
    const headers = this.getAuthHeaders();
    return this.http.get(`${this.API_URL}/paiements/${paymentId}`, { headers })
      .pipe(catchError(this.handleError));
  }

  // Obtenir les paiements d'une commande
  getPaymentsByOrder(orderId: string): Observable<any> {
    const headers = this.getAuthHeaders();
    return this.http.get(`${this.API_URL}/paiements/commande/${orderId}`, { headers })
      .pipe(catchError(this.handleError));
  }
}