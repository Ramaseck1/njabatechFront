import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { CategoryService, Category } from '../../services/category.service';

@Component({
  selector: 'app-category-icons',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './category-icons.html',
  styleUrls: ['./category-icons.scss']
})
export class CategoryIconsComponent implements OnInit {
  categories: Category[] = [];
  loading = false;
  error = '';
  selectedCategory: string | null = null;

  constructor(
    private categoryService: CategoryService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadCategories();
  }

  loadCategories(): void {
    this.loading = true;
    this.error = '';

    this.categoryService.getCategories().subscribe({
      next: (response) => {
        this.loading = false;
        if (response.success) {
          this.categories = response.data.categories;
          console.log('Catégories chargées dans category-icons:', this.categories);
        } else {
          this.error = 'Erreur lors du chargement des catégories';
        }
      },
      error: (error) => {
        this.loading = false;
        this.error = 'Erreur lors du chargement des catégories';
        console.error('Erreur lors du chargement des catégories:', error);
      }
    });
  }

  getProductCount(category: Category): number {
    return category._count?.produits || 0;
  }

  onCategoryClick(category: Category): void {
    this.selectedCategory = category.id;
    
    // Navigation vers la liste des produits de cette catégorie
    // Vous pouvez ajuster cette route selon votre structure
    this.router.navigate(['/products'], { 
      queryParams: { category: category.id, name: category.nom } 
    });
  }

  getCategoryColor(index: number): string {
    const colors = [
      '#ff6b6b', '#4ecdc4', '#45b7d1', 
      '#f9ca24', '#6c5ce7', '#fd79a8'
    ];
    return colors[index % colors.length];
  }

  getCategoryIcon(category: Category): string {
    // Icônes par défaut selon le nom de la catégorie
    const categoryName = category.nom.toLowerCase();
    
    if (categoryName.includes('céréal') || categoryName.includes('céréales')) {
      return '🌾';
    } else if (categoryName.includes('lait') || categoryName.includes('laitage')) {
      return '🥛';
    } else if (categoryName.includes('légume') || categoryName.includes('vegetable')) {
      return '🥬';
    } else if (categoryName.includes('viande') || categoryName.includes('meat')) {
      return '🥩';
    } else if (categoryName.includes('électronique') || categoryName.includes('electronic')) {
      return '📱';
    } else if (categoryName.includes('rama')) {
      return '🏪';
    } else {
      return '📦';
    }
  }

  retryLoad(): void {
    this.loadCategories();
  }
}
