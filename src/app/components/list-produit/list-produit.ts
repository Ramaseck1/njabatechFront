import { Component, OnInit } from '@angular/core';
import { ProductCardComponent } from '../product-card/product-card';
import { CommonModule } from '@angular/common';
import { Product, ProductService } from '../../services/product.service';
import { CategoryService, Category } from '../../services/category.service';
import { ActivatedRoute, Router } from '@angular/router';

@Component({
  selector: 'app-product-list',
  standalone: true,
  imports: [CommonModule, ProductCardComponent],
  templateUrl: './list-produit.html',
  styleUrls: ['./list-produit.scss']
})
export class ListProduit implements OnInit {
  products: Product[] = [];
  categories: Category[] = [];
  selectedCategory: string = '';
  selectedCategoryName: string = '';
  loading = false;
  error = '';
  searchTerm = '';
  isHomePage: boolean = false;
  
  // Propriétés de pagination
  currentPage: number = 1;
  itemsPerPage: number = 6; // Réduit pour tester
  totalItems: number = 0;
  totalPages: number = 0;
  paginatedProducts: Product[] = [];

  constructor(
    private productService: ProductService,
    private categoryService: CategoryService,
    private route: ActivatedRoute,
    public router: Router
  ) {}

  ngOnInit(): void {
    console.log('=== INITIALISATION DU COMPOSANT LIST-PRODUIT ===');
    
    // Détecter si nous sommes sur la page home
    this.isHomePage = this.router.url === '/' || this.router.url === '/home';
    console.log('URL actuelle:', this.router.url, 'isHomePage:', this.isHomePage);
    console.log('Route path:', this.route.snapshot.routeConfig?.path);
    
    this.loadCategories();
    this.loadProducts();
    
    // Écouter les changements de paramètres d'URL
    this.route.queryParams.subscribe(params => {
      this.searchTerm = params['search'] || '';
      this.selectedCategory = params['category'] || '';
      this.currentPage = parseInt(params['page']) || 1;
      
      if (this.selectedCategory) {
        this.updateSelectedCategoryName();
      }
      
      this.loadProducts();
    });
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

  loadProducts(): void {
    console.log('=== CHARGEMENT DES PRODUITS ===');
    this.loading = true;
    this.error = '';

    this.productService.getProductsWithoutAuth().subscribe({
      next: (response) => {
        this.loading = false;
        if (response.success) {
          // Stocker tous les produits non filtrés
          this.allProducts = response.data.produits;
          console.log('Tous les produits chargés:', this.allProducts.length);
          
          // Appliquer le filtrage local
          this.filterProducts();
        }
      },
      error: (error) => {
        this.loading = false;
        this.error = 'Erreur lors du chargement des produits';
        console.error('Erreur:', error);
      }
    });
  }

  updateSelectedCategoryName(): void {
    if (this.selectedCategory) {
      const category = this.categories.find(cat => cat.id === this.selectedCategory);
      this.selectedCategoryName = category ? category.nom : '';
    } else {
      this.selectedCategoryName = '';
    }
  }

  onCategoryChange(event: Event): void {
    const target = event.target as HTMLSelectElement;
    const categoryId = target.value;
    
    console.log('=== CHANGEMENT DE CATÉGORIE ===');
    console.log('Nouvelle catégorie sélectionnée:', categoryId);
    console.log('Type de categoryId:', typeof categoryId);
    console.log('Ancienne catégorie:', this.selectedCategory);
    
    this.selectedCategory = categoryId;
    this.updateSelectedCategoryName();
    this.currentPage = 1; // Réinitialiser à la première page
    
    console.log('Catégorie mise à jour:', this.selectedCategory);
    console.log('Nom de la catégorie:', this.selectedCategoryName);
    
    // Filtrer les produits localement sans recharger depuis l'API
    this.filterProducts();
    
    // Mettre à jour l'URL silencieusement sans navigation
    const queryParams: any = {};
    if (this.searchTerm) queryParams.search = this.searchTerm;
    if (categoryId) queryParams.category = categoryId;
    
    this.router.navigate([], { 
      relativeTo: this.route, 
      queryParams,
      queryParamsHandling: 'merge',
      replaceUrl: true // Remplace l'URL sans ajouter d'historique
    });
    
    console.log('=== FIN CHANGEMENT DE CATÉGORIE ===');
  }

  clearFilters(): void {
    this.selectedCategory = '';
    this.selectedCategoryName = '';
    this.searchTerm = '';
    this.currentPage = 1; // Réinitialiser à la première page
    
    // Appliquer le filtrage local
    this.filterProducts();
    
    // Mettre à jour l'URL
    this.router.navigate([], { 
      relativeTo: this.route, 
      queryParams: {},
      replaceUrl: true
    });
  }

  getCategoryName(categoryId: string): string {
    const category = this.categories.find(cat => cat.id === categoryId);
    return category ? category.nom : 'Catégorie inconnue';
  }

  getProductCount(category: Category): number {
    return category._count?.produits || 0;
  }

  // Stocker tous les produits non filtrés
  allProducts: Product[] = [];

  // Méthode pour filtrer les produits localement
  filterProducts(): void {
    console.log('=== FILTRAGE LOCAL DES PRODUITS ===');
    console.log('Produits totaux disponibles:', this.allProducts.length);
    console.log('Catégorie sélectionnée:', this.selectedCategory);
    console.log('Terme de recherche:', this.searchTerm);
    console.log('Est-ce la page home:', this.isHomePage);

    let filteredProducts = [...this.allProducts]; // Copie de tous les produits

    // Filtrer par catégorie si sélectionnée
    if (this.selectedCategory) {
      const beforeFilter = filteredProducts.length;
      filteredProducts = filteredProducts.filter(product => {
        const matches = product.categorieId && product.categorieId === this.selectedCategory;
        console.log(`Produit ${product.nom}: categorieId=${product.categorieId}, selected=${this.selectedCategory}, matches=${matches}`);
        return matches;
      });
      console.log(`Filtrage catégorie: ${beforeFilter} → ${filteredProducts.length} produits`);
    }

    // Filtrer par terme de recherche si fourni
    if (this.searchTerm) {
      const searchLower = this.searchTerm.toLowerCase();
      const beforeSearch = filteredProducts.length;
      filteredProducts = filteredProducts.filter(product =>
        product.nom.toLowerCase().includes(searchLower) ||
        product.description?.toLowerCase().includes(searchLower)
      );
      console.log(`Filtrage recherche: ${beforeSearch} → ${filteredProducts.length} produits`);
    }

    // Vérifier si nous sommes sur la page listproduit
    const isListProduitPage = this.router.url.includes('/listproduit');
    console.log('=== DÉCISION PAGINATION ===');
    console.log('URL:', this.router.url);
    console.log('isHomePage:', this.isHomePage);
    console.log('isListProduitPage:', isListProduitPage);
    console.log('Produits filtrés:', filteredProducts.length);
    
    if (this.isHomePage && !isListProduitPage) {
      // Limiter à 10 produits maximum sur la page home
      const beforeLimit = filteredProducts.length;
      filteredProducts = filteredProducts.slice(0, 10);
      console.log(`Limitation page home: ${beforeLimit} → ${filteredProducts.length} produits (max 10)`);
      this.products = filteredProducts;
      this.totalItems = filteredProducts.length;
      this.totalPages = 1;
    } else {
      // Appliquer la pagination pour la page listproduit
      console.log('=== APPLICATION PAGINATION ===');
      this.applyPagination(filteredProducts);
    }

    console.log('Produits finaux affichés:', this.products.length);
    console.log('=== FIN FILTRAGE LOCAL ===');
  }

  // Méthode pour appliquer la pagination
  applyPagination(allFilteredProducts: Product[]): void {
    this.totalItems = allFilteredProducts.length;
    this.totalPages = Math.ceil(this.totalItems / this.itemsPerPage);
    
    // S'assurer que la page actuelle est valide
    if (this.currentPage > this.totalPages) {
      this.currentPage = this.totalPages > 0 ? this.totalPages : 1;
    }
    
    // Calculer l'index de début et de fin
    const startIndex = (this.currentPage - 1) * this.itemsPerPage;
    const endIndex = startIndex + this.itemsPerPage;
    
    // Extraire les produits pour la page actuelle
    this.paginatedProducts = allFilteredProducts.slice(startIndex, endIndex);
    this.products = this.paginatedProducts;
    
    console.log('=== PAGINATION APPLIQUÉE ===');
    console.log(`URL actuelle: ${this.router.url}`);
    console.log(`Is home page: ${this.isHomePage}`);
    console.log(`Total items: ${this.totalItems}`);
    console.log(`Total pages: ${this.totalPages}`);
    console.log(`Current page: ${this.currentPage}`);
    console.log(`Items per page: ${this.itemsPerPage}`);
    console.log(`Start index: ${startIndex}`);
    console.log(`End index: ${endIndex}`);
    console.log(`Products on current page: ${this.paginatedProducts.length}`);
    console.log(`All filtered products: ${allFilteredProducts.length}`);
    console.log('=== FIN PAGINATION ===');
  }

  // Méthodes de navigation de pagination
  goToPage(page: number): void {
    if (page >= 1 && page <= this.totalPages && page !== this.currentPage) {
      this.currentPage = page;
      this.filterProducts(); // Re-appliquer le filtrage avec la nouvelle page
      
      // Mettre à jour l'URL avec la page
      const queryParams: any = {};
      if (this.searchTerm) queryParams.search = this.searchTerm;
      if (this.selectedCategory) queryParams.category = this.selectedCategory;
      if (page > 1) queryParams.page = page;
      
      this.router.navigate([], { 
        relativeTo: this.route, 
        queryParams,
        queryParamsHandling: 'merge',
        replaceUrl: true
      });
    }
  }

  nextPage(): void {
    this.goToPage(this.currentPage + 1);
  }

  previousPage(): void {
    this.goToPage(this.currentPage - 1);
  }

  // Méthode pour obtenir les numéros de page à afficher
  getPageNumbers(): number[] {
    const pages: number[] = [];
    const maxVisiblePages = 5;
    
    if (this.totalPages <= maxVisiblePages) {
      // Si moins de 5 pages, afficher toutes
      for (let i = 1; i <= this.totalPages; i++) {
        pages.push(i);
      }
    } else {
      // Sinon, afficher une fenêtre glissante autour de la page actuelle
      let start = Math.max(1, this.currentPage - Math.floor(maxVisiblePages / 2));
      let end = Math.min(this.totalPages, start + maxVisiblePages - 1);
      
      // Ajuster si on est près de la fin
      if (end - start + 1 < maxVisiblePages) {
        start = Math.max(1, end - maxVisiblePages + 1);
      }
      
      for (let i = start; i <= end; i++) {
        pages.push(i);
      }
    }
    
    console.log('Pages à afficher:', pages);
    return pages;
  }

  // Fonction utilitaire pour le template
  get Math() {
    return Math;
  }

  // Méthode pour déterminer si la pagination doit être affichée
  shouldShowPagination(): boolean {
    const isListProduitPage = this.router.url.includes('/listproduit');
    const hasProducts = this.totalItems > 0;
    const notHomePage = !this.isHomePage;
    
    console.log('=== VÉRIFICATION PAGINATION ===');
    console.log('URL:', this.router.url);
    console.log('isListProduitPage:', isListProduitPage);
    console.log('hasProducts:', hasProducts);
    console.log('notHomePage:', notHomePage);
    console.log('totalItems:', this.totalItems);
    console.log('isHomePage:', this.isHomePage);
    console.log('Should show pagination:', (isListProduitPage || notHomePage) && hasProducts);
    console.log('=== FIN VÉRIFICATION ===');
    
    return (isListProduitPage || notHomePage) && hasProducts;
  }

  viewAllProducts(): void {
    // Rediriger vers la page complète des produits
    this.router.navigate(['/listproduit']);
  }
}