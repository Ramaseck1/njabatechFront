import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { tap } from 'rxjs/operators';
import { getApiUrl } from '../config/api.config';

export interface LoginRequest {
  identifiant: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  nom: string;
  prenom: string;
  telephone?: string;
  adresse?: string;
}

export interface LoginResponse {
  success: boolean;
  message: string;
  data?: {
    token: string;
    user: any;
  };
}



export interface RegisterResponse {
  success: boolean;
  message: string;
  data?: {
    token: string;
    user: any;
  };
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly API_URL = getApiUrl();
  private tokenSubject = new BehaviorSubject<string | null>(this.getStoredToken());
  public token$ = this.tokenSubject.asObservable();

  constructor(private http: HttpClient) {}

  login(credentials: LoginRequest): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.API_URL}/auth/client/login`, credentials)
      .pipe(
        tap(response => {
          if (response.data?.token) {
            this.setToken(response.data.token);
          }
        })
      );
  }

  register(userData: RegisterRequest): Observable<RegisterResponse> {
    return this.http.post<RegisterResponse>(`${this.API_URL}/auth/client/register`, userData)
      .pipe(
        tap(response => {
          if (response.data?.token) {
            this.setToken(response.data.token);
          }
        })
      );
  }

  logout(): void {
    localStorage.removeItem('token');
    this.tokenSubject.next(null);
  }

  isAuthenticated(): boolean {
    return !!this.getStoredToken();
  }

  getToken(): string | null {
    return this.getStoredToken();
  }

  getMe(): Observable<any> {
    const token = this.getToken();
    const headers = token ? { headers: { 'Authorization': `Bearer ${token}` } } : {};
    return this.http.get(`${this.API_URL}/auth/me`, headers);
  }/* Global styles */
  getCurrentUser(): any {
    const token = this.getToken();
    if (!token) return null;
    
    try {
      // Décoder le token JWT pour récupérer les informations utilisateur
      const payload = JSON.parse(atob(token.split('.')[1]));
      return {
        id: payload.id,
        email: payload.email,
        nom: payload.nom,
        prenom: payload.prenom,
        telephone: payload.telephone,
        adresse: payload.adresse
      };
    } catch (error) {
      console.error('Erreur lors du décodage du token:', error);
      return null;
    }
  }

  private setToken(token: string): void {
    localStorage.setItem('token', token);
    this.tokenSubject.next(token);
  }

  private getStoredToken(): string | null {
    return localStorage.getItem('token');
  }
} 