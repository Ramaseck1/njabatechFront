import { Component, OnInit, HostListener } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth.service';
import { CartService } from '../../services/cart.service';
import { CategoryService, Category } from '../../services/category.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './navbar.html',
  styleUrls: ['./navbar.scss']
})
export class NavbarComponent implements OnInit {
  menuOpen = false;
  userMenuOpen = false;
  isAuthenticated = false;
  cartItemCount = 0;
  searchTerm = '';
  userName: string | null = null;
  Name: string | null = null;
  categories: Category[] = [];
  selectedCategory: string = '';
  showCategoryDropdown = false;
  
  // Propriétés pour les effets du panier
  cartBadgeAnimate = false;
  showCartPopup = false;
  private previousCartCount = 0;

  constructor(
    private router: Router,
    private authService: AuthService,
    private cartService: CartService,
    private categoryService: CategoryService
  ) {}

  ngOnInit(): void {
    console.log('Initialisation du composant navbar');
    this.loadCategories();

    // Surveiller l'état d'authentification
    this.authService.token$.subscribe(token => {
      this.isAuthenticated = !!token;
      if (this.isAuthenticated) {
        this.authService.getMe().subscribe({
          next: (me) => {
            this.userName = me.nom || me.data?.nom || me.data?.user?.nom || null;
            this.Name = me.prenom || me.data?.prenom || me.data?.user?.prenom || null;
          },
          error: () => {
            this.userName = null;
            this.Name = null;
          }
        });
      } else {
        this.userName = null;
        this.Name = null;
      }
    });

    // Surveiller le panier avec détection des nouveaux ajouts
    this.cartService.cart$.subscribe(items => {
      const newCartCount = this.cartService.getCartItemCount();
      
      // Détecter l'ajout d'un nouveau produit
      if (newCartCount > this.previousCartCount) {
        this.triggerCartAnimation();
        this.checkFirstTimeCartPopup();
      }
      
      this.cartItemCount = newCartCount;
      this.previousCartCount = newCartCount;
    });
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: Event): void {
    const target = event.target as HTMLElement;
    
    if (!target.closest('.user-menu')) {
      this.userMenuOpen = false;
    }
    
    if (!target.closest('.navbar-toggle') && !target.closest('.navbar-menu')) {
      this.menuOpen = false;
    }

    if (!target.closest('.nav-link-with-dropdown')) {
      this.showCategoryDropdown = false;
    }

    // Fermer le popup si on clique en dehors
    if (!target.closest('.cart-popup') && !target.closest('.cart-button')) {
      this.showCartPopup = false;
    }
  }

  @HostListener('window:resize')
  onResize(): void {
    if (window.innerWidth > 768) {
      this.menuOpen = false;
    }
  }

  toggleMenu(): void {
    this.menuOpen = !this.menuOpen;
    if (this.menuOpen) {
      this.userMenuOpen = false;
    }
  }

  toggleUserMenu(): void {
    this.userMenuOpen = !this.userMenuOpen;
  }

  closeMenu(): void {
    this.menuOpen = false;
  }

  onSearch(event: Event): void {
    event.preventDefault();
    if (this.searchTerm.trim()) {
      this.router.navigate(['/'], { 
        queryParams: { search: this.searchTerm.trim() } 
      });
      this.searchTerm = '';
      this.closeMenu();
    }
  }

  navigateToLogin(): void {
    this.router.navigate(['/login']);
    this.closeMenu();
  }

  navigateToRegister(): void {
    this.router.navigate(['/register']);
    this.closeMenu();
  }

  navigateToCart(): void {
    this.router.navigate(['/cart']);
    this.closeMenu();
    this.showCartPopup = false;
    // Marquer que l'utilisateur a vu le panier
    localStorage.setItem('hasSeenCartPopup', 'true');
  }

  navigateToCommande(): void {
    this.router.navigate(['/commande']);
    this.closeMenu();
  }

  navigateToCategories(): void {
    this.router.navigate(['/categories']);
    this.closeMenu();
  }

  navigateToListProduit(): void {
    this.router.navigate(['/']);
    this.closeMenu();
  }

  logout(): void {
    this.authService.logout();
    this.userMenuOpen = false;
    this.closeMenu();
    this.router.navigate(['/']);
  }

  loadCategories(): void {
    this.categoryService.getCategories().subscribe({
      next: (response) => {
        if (response.success) {
          this.categories = response.data.categories;
          console.log('Catégories chargées:', this.categories);
        }
      },
      error: (error) => {
        console.error('Erreur lors du chargement des catégories:', error);
      }
    });
  }

  toggleCategoryDropdown(): void {
    this.showCategoryDropdown = !this.showCategoryDropdown;
  }

  selectCategory(categoryId: string): void {
    this.selectedCategory = categoryId;
    this.showCategoryDropdown = false;
    this.navigateToCategory(categoryId);
  }

  navigateToCategory(categoryId: string): void {
    this.router.navigate(['/listproduit'], { 
      queryParams: { category: categoryId } 
    });
    this.closeMenu();
  }

  getCategoryName(categoryId: string): string {
    const category = this.categories.find(cat => cat.id === categoryId);
    return category ? category.nom : 'Toutes les catégories';
  }

  getProductCount(category: Category): number {
    return category._count?.produits || 0;
  }

  navigateToProfile(): void {
    this.router.navigate(['/profile']);
    this.userMenuOpen = false;
  }

  // Méthodes pour les effets du panier
  private triggerCartAnimation(): void {
    this.cartBadgeAnimate = true;
    setTimeout(() => {
      this.cartBadgeAnimate = false;
    }, 3000); // Durée de 3 secondes pour 3 clignotements
  }

  private checkFirstTimeCartPopup(): void {
    const hasSeenPopup = localStorage.getItem('hasSeenCartPopup');
    if (!hasSeenPopup) {
      this.showCartPopup = true;
      // Cacher automatiquement après 5 secondes
      setTimeout(() => {
        this.showCartPopup = false;
      }, 5000);
    }
  }

  closeCartPopup(): void {
    this.showCartPopup = false;
    localStorage.setItem('hasSeenCartPopup', 'true');
  }
}