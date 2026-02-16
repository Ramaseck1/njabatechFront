import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { getApiUrl } from '../config/api.config';

export interface GIE {
  id: string;
  nom: string;
  description?: string;
  adresse?: string;
  telephone?: string;
  email?: string;
  logo?: string;
  statut: 'ACTIF' | 'INACTIF' | 'SUSPENDU';
  administrateurId: string;
  createdAt: string;
  updatedAt: string;
}

@Injectable({
  providedIn: 'root'
})
export class GIEService {
  private readonly API_URL = getApiUrl();

  constructor(private http: HttpClient) {}

  // ✅ Méthode PUBLIQUE pour récupérer un GIE par ID
  getGIEByIdPublic(id: string): Observable<{ success: boolean; data: GIE }> {
    console.log('🌐 Récupération publique du GIE:', id);
    return this.http.get<{ success: boolean; data: GIE }>(
      `${this.API_URL}/gie/${id}`
    );
  }

  // Méthode pour obtenir le badge de statut
  getStatusBadge(statut: string): { label: string; class: string } {
    switch (statut) {
      case 'ACTIF':
        return { label: 'Actif', class: 'badge-success' };
      case 'INACTIF':
        return { label: 'Inactif', class: 'badge-secondary' };
      case 'SUSPENDU':
        return { label: 'Suspendu', class: 'badge-warning' };
      default:
        return { label: 'Inconnu', class: 'badge-default' };
    }
  }
}