import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-promotion-section',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './promotion-section.html',
  styleUrls: ['./promotion-section.scss']
})
export class PromotionSectionComponent {
  offres = [
    { 
      titre: 'Snacks & Jus', 
      description: 'Jusqu\'à -30% sur les snacks, jus et produits locaux !', 
      reduction: '30%',
      image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQQigVsApr5RkNF9RLD326eeAb-mNn_A-Ucvw&s'
    },
    { 
      titre: 'Produits Locaux', 
      description: 'Découvrez nos produits locaux à prix réduits !', 
      reduction: '25%',
      image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQQigVsApr5RkNF9RLD326eeAb-mNn_A-Ucvw&s'
    },
    { 
      titre: 'Épicerie Fine', 
      description: 'Offre spéciale sur notre sélection d\'épicerie fine', 
      reduction: '20%',
      image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQQigVsApr5RkNF9RLD326eeAb-mNn_A-Ucvw&s'
    }
  ];
}