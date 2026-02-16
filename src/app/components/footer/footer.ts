import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [FormsModule], // Nécessaire pour ngModel
  templateUrl: './footer.html',
  styleUrls: ['./footer.scss']
})
export class FooterComponent {
  contactEmail: string = '';

  sendContactEmail() {
    if (!this.contactEmail.trim()) {
      alert('Veuillez entrer votre adresse email');
      return;
    }

    if (!this.isValidEmail(this.contactEmail)) {
      alert('Veuillez entrer une adresse email valide');
      return;
    }

    // Créer le lien mailto
    const subject = 'Contact depuis le site web - Boutique E-commerce';
    const body = `Bonjour,\n\nJe vous contacte depuis votre site web.\n\nMon email: ${this.contactEmail}\n\nCordialement`;
    
    const mailtoLink = `mailto:Njabatech@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    
    try {
      // Méthode plus compatible pour ouvrir le client email
      const link = document.createElement('a');
      link.href = mailtoLink;
      link.target = '_blank';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      
      // Réinitialiser le formulaire
      this.contactEmail = '';
    } catch (error) {
      console.error('Erreur lors de l\'ouverture du client email:', error);
      // Fallback : copier l'email dans le clipboard
      this.copyEmailToClipboard();
    }
  }

  copyEmailToClipboard() {
    const email = 'Njabatech@gmail.com';
    if (navigator.clipboard) {
      navigator.clipboard.writeText(email).then(() => {
        alert(`Email copié dans le presse-papiers: ${email}`);
      }).catch(() => {
        this.fallbackCopyEmail(email);
      });
    } else {
      this.fallbackCopyEmail(email);
    }
  }

  private fallbackCopyEmail(email: string) {
    // Méthode de fallback pour les navigateurs plus anciens
    const textArea = document.createElement('textarea');
    textArea.value = email;
    document.body.appendChild(textArea);
    textArea.select();
    
    try {
      document.execCommand('copy');
      alert(`Email copié: ${email}`);
    } catch (err) {
      alert(`Veuillez copier manuellement: ${email}`);
    }
    
    document.body.removeChild(textArea);
  }

  private isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }
}