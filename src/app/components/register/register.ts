import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService, RegisterRequest } from '../../services/auth.service';
import { PasswordValidationService, PasswordValidationResult } from '../../services/password-validation.service';
import { CountryService, Country } from '../../services/country.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule],
  templateUrl: './register.html',
  styleUrls: ['./register.scss']
})
export class RegisterComponent implements OnInit {
  registerForm: FormGroup;
  isSubmitting = false;
  errorMessage = '';
  
  // Propriétés pour la validation de mot de passe
  passwordValidation: PasswordValidationResult | null = null;
  showPassword = false;
  showConfirmPassword = false;
  
  // Propriétés pour le sélecteur de pays
  countries: Country[] = [];
  selectedCountry: Country;
  showCountryDropdown = false;
  searchQuery = '';

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router,
    private passwordValidationService: PasswordValidationService,
    private countryService: CountryService
  ) {
    this.selectedCountry = this.countryService.getDefaultCountry();
    
    this.registerForm = this.fb.group({
      prenom: ['', [Validators.required, Validators.minLength(2)]],
      nom: ['', [Validators.required, Validators.minLength(2)]],
      email: ['', [ Validators.email]],
      countryCode: [this.selectedCountry.code, [Validators.required]],
      telephone: ['', [Validators.required, Validators.pattern(/^\d{7,15}$/)]],
      adresse: ['', [Validators.required, Validators.minLength(5)]],
      password: ['', [Validators.required, Validators.minLength(8)]],
      confirmPassword: ['', [Validators.required]]
    }, { validators: this.passwordMatchValidator });
  }

  ngOnInit(): void {
          window.scrollTo(0, 0);

    this.countries = this.countryService.getPopularCountries();
    
    // Écouter les changements du mot de passe pour la validation
    this.registerForm.get('password')?.valueChanges.subscribe(password => {
      this.passwordValidation = this.passwordValidationService.validatePassword(password);
    });
    
    // Écouter les changements du pays sélectionné
    this.registerForm.get('countryCode')?.valueChanges.subscribe(countryCode => {
      this.selectedCountry = this.countryService.getCountryByCode(countryCode) || this.selectedCountry;
      this.updateTelephoneValidation();
    });
  }

  // Nouvelle méthode pour vérifier s'il y a des erreurs de validation
  hasValidationErrors(): boolean {
    if (!this.registerForm) return false;
    
    return Object.keys(this.registerForm.controls).some(key => {
      const control = this.registerForm.get(key);
      return control?.invalid && control?.touched;
    });
  }

  // Nouvelle méthode pour récupérer toutes les erreurs de validation
  getAllValidationErrors(): string[] {
    const errors: string[] = [];
    
    if (!this.registerForm) return errors;

    Object.keys(this.registerForm.controls).forEach(key => {
      const control = this.registerForm.get(key);
      
      if (control?.errors && control.touched) {
        const fieldLabel = this.getFieldLabel(key);
        
        if (control.errors['required']) {
          errors.push(`${fieldLabel} est requis`);
        }
      /*   if (control.errors['email']) {
          errors.push(`${fieldLabel} doit être une adresse email valide`);
        } */
       
        if (control.errors['pattern']) {
          if (key === 'telephone') {
            errors.push(`Le numéro de téléphone doit être valide pour ${this.selectedCountry.name}`);
          } else {
            errors.push(`${fieldLabel} a un format invalide`);
          }
        }
        if (control.errors['passwordMismatch']) {
          errors.push('Les mots de passe ne correspondent pas');
        }
      }
    });

    // Ajouter les erreurs de validation du mot de passe personnalisées
    if (this.passwordValidation && this.passwordValidation.errors.length > 0 && 
        this.registerForm.get('password')?.touched) {
      this.passwordValidation.errors.forEach(error => {
        errors.push(`Mot de passe : ${error}`);
      });
    }

    return errors;
  }

  // Méthode passwordsMatch
  passwordsMatch(password: string, confirmPassword: string): boolean {
    return password === confirmPassword;
  }

  passwordMatchValidator(form: FormGroup) {
    const password = form.get('password');
    const confirmPassword = form.get('confirmPassword');
    
    if (password && confirmPassword && password.value !== confirmPassword.value) {
      confirmPassword.setErrors({ passwordMismatch: true });
      return { passwordMismatch: true };
    }
    
    return null;
  }

  onSubmit() {
    // Marquer tous les champs comme touchés pour afficher les erreurs
    this.markFormGroupTouched();
    
    if (this.registerForm.valid) {
      this.isSubmitting = true;
      this.errorMessage = '';

      const userData: RegisterRequest = {
        email: this.registerForm.value.email,
        password: this.registerForm.value.password,
        nom: this.registerForm.value.nom,
        prenom: this.registerForm.value.prenom,
        telephone: this.getFullPhoneNumber(),
        adresse: this.registerForm.value.adresse
      };

      this.authService.register(userData).subscribe({
        next: (response) => {
          console.log('Registration successful:', response);
          this.isSubmitting = false;
          this.router.navigate(['/login']);
        },
        error: (error) => {
          console.error('Registration error:', error);
          this.isSubmitting = false;
          this.errorMessage = error.error?.message || 'Erreur lors de l\'inscription';
          
          // Faire défiler vers le haut pour voir l'erreur
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      });
    } else {
      // Faire défiler vers le haut pour voir les erreurs de validation
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  private markFormGroupTouched() {
    Object.keys(this.registerForm.controls).forEach(key => {
      this.registerForm.get(key)?.markAsTouched();
    });
  }

  // Méthodes pour la gestion des pays
  toggleCountryDropdown(): void {
    this.showCountryDropdown = !this.showCountryDropdown;
    if (this.showCountryDropdown) {
      this.searchQuery = '';
    }
  }

  selectCountry(country: Country): void {
    this.selectedCountry = country;
    this.registerForm.patchValue({ countryCode: country.code });
    this.showCountryDropdown = false;
    this.updateTelephoneValidation();
  }

  searchCountries(): void {
    if (this.searchQuery.trim()) {
      this.countries = this.countryService.searchCountries(this.searchQuery);
    } else {
      this.countries = this.countryService.getPopularCountries();
    }
  }

  updateTelephoneValidation(): void {
    const telephoneControl = this.registerForm.get('telephone');
    if (telephoneControl) {
      // Mettre à jour le placeholder selon le pays
      const input = document.getElementById('telephone') as HTMLInputElement;
      if (input) {
        input.placeholder = this.selectedCountry.format || 'Numéro de téléphone';
      }
    }
  }

  getFullPhoneNumber(): string {
    const telephone = this.registerForm.get('telephone')?.value;
    if (telephone && this.selectedCountry) {
      return this.countryService.formatPhoneNumber(telephone, this.selectedCountry);
    }
    return telephone || '';
  }

  // Méthodes pour la validation de mot de passe
  togglePasswordVisibility(): void {
    this.showPassword = !this.showPassword;
  }

  toggleConfirmPasswordVisibility(): void {
    this.showConfirmPassword = !this.showConfirmPassword;
  }

  generateSecurePassword(): void {
    const securePassword = this.passwordValidationService.generateSecurePassword();
    this.registerForm.patchValue({ password: securePassword });
  }

  getPasswordStrengthColor(): string {
    if (!this.passwordValidation) return '#ccc';
    return this.passwordValidationService.getStrengthColor(this.passwordValidation.strength);
  }

  getErrorMessage(fieldName: string): string {
    const control = this.registerForm.get(fieldName);
    
    if (control?.errors && control.touched) {
      if (control.errors['required']) {
        return `${this.getFieldLabel(fieldName)} est requis`;
      }
     /*  if (control.errors['email']) {
        return 'Email invalide';
      } */
      if (control.errors['minlength']) {
        return `${this.getFieldLabel(fieldName)} doit contenir au moins ${control.errors['minlength'].requiredLength} caractères`;
      }
      if (control.errors['pattern']) {
        if (fieldName === 'telephone') {
          return `Le numéro doit être valide pour ${this.selectedCountry.name}`;
        }
        return 'Format invalide';
      }
      if (control.errors['passwordMismatch']) {
        return 'Les mots de passe ne correspondent pas';
      }
    }
    return '';
  }

  private getFieldLabel(fieldName: string): string {
    const labels: { [key: string]: string } = {
      prenom: 'Prénom',
      nom: 'Nom',
      email: 'Email',
      telephone: 'Téléphone',
      adresse: 'Adresse',
      password: 'Mot de passe',
      confirmPassword: 'Confirmation du mot de passe'
    };
    return labels[fieldName] || fieldName;
  }

  navigateToLogin(): void {
    this.router.navigate(['/login']);
  }
}