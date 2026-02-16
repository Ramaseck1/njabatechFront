// hero-banner.component.ts
import { CommonModule } from '@angular/common';
import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-hero-banner',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './hero-banner.html',
  styleUrls: ['./hero-banner.scss']
})
export class HeroBannerComponent implements OnInit, OnDestroy {
  
  // URLs des images pour le slider
  backgroundImages: string[] = [
    'https://res.cloudinary.com/dtpvh5zrk/image/upload/v1757936811/produits/btu0v9hghudur6c4bzk8.png',
    'https://images.unsplash.com/photo-1542838132-92c53300491e?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1000&q=80',
    'https://res.cloudinary.com/dtpvh5zrk/image/upload/v1757942929/categories/qpvcmdueq63uybiaygfk.jpg'
  ];

  currentImageIndex: number = 0;
  currentBackgroundImage: string = this.backgroundImages[0];
  private intervalId: any;
  constructor(
    private router: Router
  ) {}



  ngOnInit() {
    this.startSlider();
  }

  ngOnDestroy() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
    }
  }

  startSlider() {
    // Change d'image toutes les 4 secondes
    this.intervalId = setInterval(() => {
      this.nextImage();
    }, 4000);
  }

  nextImage() {
    this.currentImageIndex = (this.currentImageIndex + 1) % this.backgroundImages.length;
    this.currentBackgroundImage = this.backgroundImages[this.currentImageIndex];
  }

  previousImage() {
    this.currentImageIndex = this.currentImageIndex === 0 
      ? this.backgroundImages.length - 1 
      : this.currentImageIndex - 1;
    this.currentBackgroundImage = this.backgroundImages[this.currentImageIndex];
  }

  goToImage(index: number) {
    this.currentImageIndex = index;
    this.currentBackgroundImage = this.backgroundImages[index];
  }
  goCommande() {
    this.router.navigate(['/listproduit']);
  }
}