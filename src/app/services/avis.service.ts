import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { getApiUrl } from '../config/api.config';

export interface Avis {
  id: number;
  rating: number;
  comment: string;
  clientId: number;
  client?: {
    nom: string;
    prenom: string;
  };
  createdAt: string;
}

export interface AvisProduit {
  id: number;
  rating: number;
  produitId: string;
  clientId?: number;
  createdAt: string;
}

export interface CreateAvisRequest {
  rating: number;
  comment: string;
}

// Interface corrigée pour inclure le produitId
export interface CreateAvisRequestProduit {
  rating: number;
  produitId: string; // IMPORTANT: ID du produit obligatoire
}
export interface getAllAvisProduits {
 
}

export interface AvisResponse {
  success: boolean;
  message?: string;
  data?: Avis | Avis[];
}

export interface AvisResponseProduit {
  success: boolean;
  message?: string;
    average?: number; // ✅ ajouter cette ligne
  data?: AvisProduit | AvisProduit[];
}

@Injectable({
  providedIn: 'root'
})
export class AvisService {
  private readonly API_URL = getApiUrl();

  constructor(private http: HttpClient) {}

  /**
   * Créer un nouvel avis client (nécessite authentification)
   */
  createAvis(avisData: CreateAvisRequest): Observable<AvisResponse> {
    const token = this.getToken();
    const headers = new HttpHeaders({
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    });

    return this.http.post<AvisResponse>(
      `${this.API_URL}/clients/avis`,
      avisData,
      { headers }
    );
  }

  /**
   * Créer un avis pour un produit spécifique (nécessite authentification)
   */createAvisproduit(avisDataProduit: CreateAvisRequestProduit): Observable<AvisResponseProduit> {
  const token = this.getToken();
  
  if (!token) {
    throw new Error('Token d\'authentification manquant. Veuillez vous connecter.');
  }

  const headers = new HttpHeaders({
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  });

  console.log('📤 Envoi vers:', `${this.API_URL}/produits/avis-produit`);
  console.log('📤 Données:', avisDataProduit);

  return this.http.post<AvisResponseProduit>(
    `${this.API_URL}/produits/avis-produit`,
    avisDataProduit,
    { headers }
  );
}



  /**
   * Récupérer tous les avis clients (public)
   */
  getAllAvis(): Observable<AvisResponse> {
    return this.http.get<AvisResponse>(`${this.API_URL}/clients/avis/all`);
  }

  /**
   * Récupérer tous les avis produits (public)
   */
  getAllAvisProduits(): Observable<AvisResponseProduit> {
    return this.http.get<AvisResponseProduit>(`${this.API_URL}/produits/avis-produit/all`);
  }

  /**
   * Récupérer les avis d'un produit spécifique
   */
 getAvisByProduit(produitId: string): Observable<AvisResponseProduit> {
  const token = this.getToken();
  
  const headers = token ? new HttpHeaders({
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  }) : undefined;

  return this.http.get<AvisResponseProduit>(
    `${this.API_URL}/produits/avis/${produitId}`, // endpoint adapté au backend
    token ? { headers } : {}
  );
}



  /**
   * Récupérer les avis du client connecté (nécessite authentification)
   */
  getMyAvis(): Observable<AvisResponse> {
    const token = this.getToken();
    const headers = new HttpHeaders({
      'Authorization': `Bearer ${token}`
    });

    return this.http.get<AvisResponse>(
      `${this.API_URL}/clients/avis/my`,
      { headers }
    );
  }

  /**
   * Supprimer un avis (admin seulement)
   */
  deleteAvis(id: number): Observable<AvisResponse> {
    const token = this.getToken();
    const headers = new HttpHeaders({
      'Authorization': `Bearer ${token}`
    });

    return this.http.delete<AvisResponse>(
      `${this.API_URL}/clients/avis/${id}`,
      { headers }
    );
  }

  /**
   * Formater la date en français
   */
  formatDate(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
  }

  /**
   * Calculer la note moyenne
   */
  calculateAverageRating(avisList: Avis[] | AvisProduit[]): number {
    if (!avisList || avisList.length === 0) return 0;
    const total = avisList.reduce((sum, avis) => sum + avis.rating, 0);
    return Math.round((total / avisList.length) * 10) / 10;
  }

  /**
   * Générer un tableau d'étoiles pour l'affichage
   */
  getStarsArray(rating: number): { full: number; half: boolean; empty: number } {
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 >= 0.5;
    const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);

    return {
      full: fullStars,
      half: hasHalfStar,
      empty: emptyStars
    };
  }

  /**
   * Récupérer le token du localStorage
   */
  private getToken(): string | null {
    return localStorage.getItem('token');
  }
}