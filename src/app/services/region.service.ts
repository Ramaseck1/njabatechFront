import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface Region {
  id: string;
  nom: string;
  description?: string;
  fraisLivraisonInterne: number;
  fraisLivraisonExterne: number;
  createdAt: string;
  updatedAt: string;
}

export interface Adresse {
  id: string;
  nom: string;
  description?: string;
  codePostal?: string;
  fraisLivraison: number;
  regionId: string;
  region: Region;
  createdAt: string;
  updatedAt: string;
}

export interface FraisLivraisonResponse {
  fraisLivraison: number;
  regionSource: Region;
  regionDestination: Region;
  adresseDestination?: Adresse;
}

@Injectable({
  providedIn: 'root'
})
export class RegionService {
  private apiUrl = environment.apiUrl;

  constructor(private http: HttpClient) { }

  // Récupérer toutes les régions
  getRegions(): Observable<{ success: boolean; data: Region[] }> {
    return this.http.get<{ success: boolean; data: Region[] }>(`${this.apiUrl}/regions`);
  }

  // Récupérer une région par ID
  getRegionById(id: string): Observable<{ success: boolean; data: Region }> {
    return this.http.get<{ success: boolean; data: Region }>(`${this.apiUrl}/regions/${id}`);
  }

  // Récupérer les adresses d'une région
  getAdressesByRegion(regionId: string): Observable<{ success: boolean; data: Adresse[] }> {
    return this.http.get<{ success: boolean; data: Adresse[] }>(`${this.apiUrl}/adresses/region/${regionId}`);
  }

  // Récupérer toutes les adresses
  getAdresses(): Observable<{ success: boolean; data: Adresse[] }> {
    return this.http.get<{ success: boolean; data: Adresse[] }>(`${this.apiUrl}/adresses`);
  }

  // Calculer les frais de livraison
  calculateFraisLivraison(
    regionSourceId: string, 
    regionDestinationId: string, 
    adresseDestinationId?: string
  ): Observable<{ success: boolean; data: FraisLivraisonResponse }> {
    const payload = {
      regionSourceId,
      regionDestinationId,
      adresseDestinationId
    };
    return this.http.post<{ success: boolean; data: FraisLivraisonResponse }>(
      `${this.apiUrl}/regions/calculate-frais-livraison`, 
      payload
    );
  }
} 