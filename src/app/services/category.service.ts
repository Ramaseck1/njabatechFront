import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { getApiUrl } from '../config/api.config';

export interface Category {
  id: string;
  nom: string;
  description?: string;
  couleur?: string;
  image?: string;
  createdAt: string;
  updatedAt: string;
  _count?: {
    produits: number;
  };
}

@Injectable({
  providedIn: 'root'
})
export class CategoryService {
  private API_URL = getApiUrl();

  constructor(private http: HttpClient) {}

  // Récupérer toutes les catégories
  getCategories(): Observable<{ success: boolean; data: { categories: Category[]; pagination: any } }> {
    return this.http.get<{ success: boolean; data: { categories: Category[]; pagination: any } }>(`${this.API_URL}/categories`);
  }

  // Récupérer les catégories avec le nombre de produits
  getCategoriesWithCount(): Observable<{ success: boolean; data: Category[] }> {
    return this.http.get<{ success: boolean; data: Category[] }>(`${this.API_URL}/categories/with-count`);
  }

  // Récupérer une catégorie par ID
  getCategoryById(id: string): Observable<{ success: boolean; data: Category }> {
    return this.http.get<{ success: boolean; data: Category }>(`${this.API_URL}/categories/${id}`);
  }

  // Rechercher des catégories
  searchCategories(query: string): Observable<{ success: boolean; data: Category[] }> {
    return this.http.get<{ success: boolean; data: Category[] }>(`${this.API_URL}/categories/search?q=${encodeURIComponent(query)}`);
  }
} 