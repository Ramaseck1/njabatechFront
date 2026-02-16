import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule, CommonModule],
  templateUrl: './login.html',
  styleUrls: ['./login.scss']
})
export class LoginComponent {
  loginData = {
    identifiant: '',
    password: ''
  };
  
  loading = false;
  errorMessage = '';
  showPassword = false; // Nouvelle propriété pour gérer la visibilité du mot de passe

  constructor(
    private router: Router,
    private authService: AuthService
  ) {}

  rememberMe = false;

   ngOnInit(): void {
     // Scroll vers le haut au chargement de la page

      window.scrollTo(0, 0);

    // Récupérer les données de la commande depuis localStorage
   
  }
  // Nouvelle méthode pour basculer la visibilité du mot de passe
  togglePasswordVisibility(): void {
    this.showPassword = !this.showPassword;
  }

  onLogin(): void {
    if (!this.loginData.identifiant || !this.loginData.password) {
      this.errorMessage = 'Veuillez remplir tous les champs';
      return;
    }

    this.loading = true;
    this.errorMessage = '';

    this.authService.login(this.loginData).subscribe({
      next: (response) => {
        console.log('Login successful:', response);
        this.loading = false;
        // Rediriger vers la page d'accueil après connexion
        this.router.navigate(['/']);
      },
      error: (error) => {
        console.error('Login error:', error);
        this.loading = false;
        this.errorMessage = error.error?.message || 'Erreur lors de la connexion';
      }
    });
  }

  onForgotPassword(): void {
    console.log('Forgot password clicked');
    // Logique pour mot de passe oublié
  }

  navigateToRegister(): void {
    this.router.navigate(['/register']);
  }
}