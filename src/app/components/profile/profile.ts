import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

interface UserProfile {
  id: string;
  email: string;
  nom: string;
  prenom: string;
  telephone?: string;
  adresse?: string;
  statut: string;
  createdAt: string;
}

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './profile.html',
  styleUrls: ['./profile.scss']
})
export class ProfileComponent implements OnInit {
  userProfile: UserProfile | null = null;
  loading = true;
  error = false;
  errorMessage = '';

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadUserProfile();
  }

  async loadUserProfile(): Promise<void> {
    try {
      this.loading = true;
      this.error = false;
      
      // Récupérer les informations de l'utilisateur connecté
      const user = this.authService.getCurrentUser();
      if (!user) {
        this.router.navigate(['/login']);
        return;
      }

      // Simuler un appel API pour récupérer le profil complet
      // En réalité, vous feriez un appel à votre service
      this.userProfile = {
        id: user.id,
        email: user.email,
        nom: user.nom || 'Non renseigné',
        prenom: user.prenom || 'Non renseigné',
        telephone: user.telephone || 'Non renseigné',
        adresse: user.adresse || 'Non renseigné',
        statut: 'ACTIF',
        createdAt: new Date().toLocaleDateString('fr-FR')
      };
      
    } catch (error) {
      console.error('Erreur lors du chargement du profil:', error);
      this.error = true;
      this.errorMessage = 'Erreur lors du chargement du profil';
    } finally {
      this.loading = false;
    }
  }

  editProfile(): void {
    // Navigation vers la page d'édition du profil
    this.router.navigate(['/profile/edit']);
  }

  changePassword(): void {
    // Navigation vers la page de changement de mot de passe
    this.router.navigate(['/profile/password']);
  }

  goBack(): void {
    this.router.navigate(['/']);
  }

  formatDate(dateString: string): string {
    return new Date(dateString).toLocaleDateString('fr-FR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  }
}
