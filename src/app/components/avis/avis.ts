import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AvisService, Avis, CreateAvisRequest } from '../../services/avis.service';
import { AuthService } from '../../services/auth.service';

interface Testimonial {
  id: number;
  rating: number;
  text: string;
  author: string;
  date: string;
}

interface NewReview {
  name: string;
  rating: number;
  comment: string;
}

@Component({
  selector: 'app-avis',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './avis.html',
  styleUrls: ['./avis.scss']
})
export class AvisComponent implements OnInit, OnDestroy {
  currentTestimonialIndex = 0;
  showReviewModal = false;
  showLoginModal = false; // Nouveau modal de connexion
  showSuccessNotification = false;
  isLoading = false;
  errorMessage = '';
  
  // Variables pour l'animation
  isAnimating = false;
  animationDirection: 'left' | 'right' = 'right';
  
  // Auto-play du carrousel
  autoPlayInterval: any;
  autoPlayEnabled = true;
  autoPlayDelay = 5000;
  
  // Touch/Swipe support
  touchStartX = 0;
  touchEndX = 0;
  
  newReview: NewReview = {
    name: '',
    rating: 0,
    comment: ''
  };

  testimonials: Testimonial[] = [];
  isAuthenticated = false;

  constructor(
    private avisService: AvisService,
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.checkAuthentication();
    this.loadAllAvis();
    this.startAutoPlay();
  }

  ngOnDestroy(): void {
    this.stopAutoPlay();
  }

  private checkAuthentication(): void {
    this.isAuthenticated = this.authService.isAuthenticated();
    if (this.isAuthenticated) {
      const user = this.authService.getCurrentUser();
      if (user) {
        this.newReview.name = `${user.prenom} ${user.nom}`;
      }
    }
  }

  loadAllAvis(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.avisService.getAllAvis().subscribe({
      next: (response) => {
        if (response.success && Array.isArray(response.data)) {
          this.testimonials = response.data.map((avis: Avis) => ({
            id: avis.id,
            rating: avis.rating,
            text: avis.comment,
            author: avis.client 
              ? `${avis.client.prenom} ${avis.client.nom}` 
              : 'Client anonyme',
            date: avis.createdAt
          }));
        }
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Erreur lors du chargement des avis:', error);
        this.errorMessage = 'Impossible de charger les avis pour le moment.';
        this.isLoading = false;
      }
    });
  }

  get currentTestimonial(): Testimonial {
    return this.testimonials[this.currentTestimonialIndex] || {
      id: 0,
      rating: 0,
      text: 'Aucun avis disponible',
      author: '',
      date: ''
    };
  }

  get averageRating(): number {
    return this.avisService.calculateAverageRating(
      this.testimonials.map(t => ({
        id: t.id,
        rating: t.rating,
        comment: t.text,
        clientId: 0,
        createdAt: t.date
      }))
    );
  }

  get totalClients(): number {
    return this.testimonials.length;
  }

  getStars(rating: number): number[] {
    return Array(5).fill(0).map((_, i) => i < rating ? 1 : 0);
  }

  formatDate(dateString: string): string {
    return this.avisService.formatDate(dateString);
  }

  // Gestion du carrousel avec animation
  previousTestimonial(): void {
    if (this.isAnimating || this.testimonials.length <= 1) return;
    
    this.animationDirection = 'right';
    this.isAnimating = true;
    this.resetAutoPlay();
    
    setTimeout(() => {
      this.currentTestimonialIndex = 
        this.currentTestimonialIndex === 0 
          ? this.testimonials.length - 1 
          : this.currentTestimonialIndex - 1;
      
      setTimeout(() => {
        this.isAnimating = false;
      }, 50);
    }, 300);
  }

  nextTestimonial(): void {
    if (this.isAnimating || this.testimonials.length <= 1) return;
    
    this.animationDirection = 'left';
    this.isAnimating = true;
    this.resetAutoPlay();
    
    setTimeout(() => {
      this.currentTestimonialIndex = 
        this.currentTestimonialIndex === this.testimonials.length - 1 
          ? 0 
          : this.currentTestimonialIndex + 1;
      
      setTimeout(() => {
        this.isAnimating = false;
      }, 50);
    }, 300);
  }

  selectTestimonial(index: number): void {
    if (this.isAnimating || index === this.currentTestimonialIndex) return;
    
    this.animationDirection = index > this.currentTestimonialIndex ? 'left' : 'right';
    this.isAnimating = true;
    this.resetAutoPlay();
    
    setTimeout(() => {
      this.currentTestimonialIndex = index;
      
      setTimeout(() => {
        this.isAnimating = false;
      }, 50);
    }, 300);
  }

  // Auto-play
  startAutoPlay(): void {
    if (!this.autoPlayEnabled || this.testimonials.length <= 1) return;
    
    this.autoPlayInterval = setInterval(() => {
      this.nextTestimonial();
    }, this.autoPlayDelay);
  }

  stopAutoPlay(): void {
    if (this.autoPlayInterval) {
      clearInterval(this.autoPlayInterval);
      this.autoPlayInterval = null;
    }
  }

  resetAutoPlay(): void {
    this.stopAutoPlay();
    if (this.autoPlayEnabled) {
      this.startAutoPlay();
    }
  }

  toggleAutoPlay(): void {
    this.autoPlayEnabled = !this.autoPlayEnabled;
    if (this.autoPlayEnabled) {
      this.startAutoPlay();
    } else {
      this.stopAutoPlay();
    }
  }

  // Touch/Swipe handlers
  onTouchStart(event: TouchEvent): void {
    this.touchStartX = event.changedTouches[0].screenX;
  }

  onTouchEnd(event: TouchEvent): void {
    this.touchEndX = event.changedTouches[0].screenX;
    this.handleSwipe();
  }

  private handleSwipe(): void {
    const swipeThreshold = 50;
    const diff = this.touchStartX - this.touchEndX;

    if (Math.abs(diff) > swipeThreshold) {
      if (diff > 0) {
        this.nextTestimonial();
      } else {
        this.previousTestimonial();
      }
    }
  }

  // Modal functions
  openReviewModal(): void {
    if (!this.isAuthenticated) {
      // Afficher le modal de connexion au lieu de l'alert
      this.showLoginModal = true;
      document.body.style.overflow = 'hidden';
      this.stopAutoPlay();
      return;
    }
    this.showReviewModal = true;
    this.errorMessage = '';
    document.body.style.overflow = 'hidden';
    this.stopAutoPlay();
  }

  closeReviewModal(): void {
    this.showReviewModal = false;
    document.body.style.overflow = 'auto';
    this.resetForm();
    if (this.autoPlayEnabled) {
      this.startAutoPlay();
    }
  }

  // Gestion du modal de connexion
  closeLoginModal(): void {
    this.showLoginModal = false;
    document.body.style.overflow = 'auto';
    if (this.autoPlayEnabled) {
      this.startAutoPlay();
    }
  }

  goToLogin(): void {
    this.closeLoginModal();
    // Rediriger vers la page de connexion avec returnUrl
    this.router.navigate(['/login'], {
      queryParams: { returnUrl: this.router.url }
    });
  }

  setRating(rating: number): void {
    this.newReview.rating = rating;
  }

  isFormValid(): boolean {
    return this.newReview.rating > 0 && 
           this.newReview.comment.trim() !== '';
  }

  submitReview(): void {
    if (!this.isFormValid()) {
      this.errorMessage = 'Veuillez remplir tous les champs requis.';
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';

    const avisData: CreateAvisRequest = {
      rating: this.newReview.rating,
      comment: this.newReview.comment
    };

    this.avisService.createAvis(avisData).subscribe({
      next: (response) => {
        if (response.success) {
          this.closeReviewModal();
          this.showSuccessNotification = true;
          this.loadAllAvis();
          
          setTimeout(() => {
            this.showSuccessNotification = false;
          }, 3000);
        }
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Erreur lors de la soumission de l\'avis:', error);
        this.errorMessage = error.error?.message || 'Une erreur est survenue lors de l\'envoi de votre avis.';
        this.isLoading = false;
      }
    });
  }
 
  private resetForm(): void {
    const user = this.authService.getCurrentUser();
    this.newReview = {
      name: user ? `${user.prenom} ${user.nom}` : '',
      rating: 0,
      comment: ''
    };
  }
}