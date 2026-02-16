import { Injectable } from '@angular/core';

export interface PasswordValidationResult {
  isValid: boolean;
  score: number; // 0-100
  strength: 'faible' | 'moyen' | 'fort';
  errors: string[];
  warnings: string[];
  suggestions: string[];
}

@Injectable({
  providedIn: 'root'
})
export class PasswordValidationService {

  constructor() { }

  /**
   * Valide un mot de passe selon des critères simples
   */
  validatePassword(password: string): PasswordValidationResult {
    const errors: string[] = [];
    const warnings: string[] = [];
    const suggestions: string[] = [];
    let score = 0;

    // Vérifications de base
    if (!password) {
      return {
        isValid: false,
        score: 0,
        strength: 'faible',
        errors: [],
        warnings: [],
        suggestions: []
      };
    }

    // Longueur minimale - réduite à 6 caractères
    if (password.length < 6) {
      errors.push('Le mot de passe doit contenir au moins 6 caractères');
    } else {
      score += 20;
    }

    // Lettres majuscules
    if (!/[A-Z]/.test(password)) {
      errors.push('Au moins une majuscule');
    } else {
      score += 25;
    }

    // Lettres minuscules
    if (!/[a-z]/.test(password)) {
      errors.push('Au moins une minuscule');
    } else {
      score += 25;
    }

    // Chiffres
    if (!/\d/.test(password)) {
      errors.push('Au moins un chiffre');
    } else {
      score += 25;
    }

    // Caractères spéciaux
    if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) {
      errors.push('Au moins un caractère spécial (!@#$%^&*...)');
    } else {
      score += 25;
    }

    // Calcul du score final
    score = Math.min(100, Math.max(0, score));

    // Détermination de la force simplifiée
    let strength: 'faible' | 'moyen' | 'fort';
    if (score < 50) strength = 'faible';
    else if (score < 75) strength = 'moyen';
    else strength = 'fort';

    return {
      isValid: errors.length === 0,
      score,
      strength,
      errors,
      warnings,
      suggestions
    };
  }

  /**
   * Génère un mot de passe sécurisé simple
   */
  generateSecurePassword(length: number = 8): string {
    const uppercase = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const lowercase = 'abcdefghijklmnopqrstuvwxyz';
    const numbers = '0123456789';
    const symbols = '!@#$%^&*';
    const allChars = uppercase + lowercase + numbers + symbols;

    let password = '';
    
    // Assurer au moins un caractère de chaque type
    password += this.getRandomChar(uppercase);
    password += this.getRandomChar(lowercase);
    password += this.getRandomChar(numbers);
    password += this.getRandomChar(symbols);

    // Remplir le reste
    for (let i = 4; i < length; i++) {
      password += this.getRandomChar(allChars);
    }

    // Mélanger le mot de passe
    return this.shuffleString(password);
  }

  private getRandomChar(chars: string): string {
    return chars.charAt(Math.floor(Math.random() * chars.length));
  }

  private shuffleString(str: string): string {
    const arr = str.split('');
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr.join('');
  }

  /**
   * Vérifie si deux mots de passe correspondent
   */
  passwordsMatch(password: string, confirmPassword: string): boolean {
    return password === confirmPassword;
  }

  /**
   * Obtient la couleur CSS pour l'indicateur de force
   */
  getStrengthColor(strength: string): string {
    switch (strength) {
      case 'faible': return '#ff4444';
      case 'moyen': return '#ffbb33';
      case 'fort': return '#00C851';
      default: return '#ff4444';
    }
  }
} 