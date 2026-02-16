import { Component } from '@angular/core';
import { HeroBannerComponent } from '../hero-banner/hero-banner';
import { CategoryIconsComponent } from '../category-icons/category-icons';
import { DiscountBannerComponent } from '../discount-banner/discount-banner';
import { ProductListComponent } from '../product-list/product-list';
import { PromotionSectionComponent } from '../promotion-section/promotion-section';
import { ListProduit } from '../list-produit/list-produit';
import { AvisComponent } from '../avis/avis';


@Component({
  selector: 'app-home',
  standalone: true,
  imports: [
    HeroBannerComponent,
    CategoryIconsComponent,
    DiscountBannerComponent,
/*     ProductListComponent,
 */    ListProduit,
 AvisComponent,
    PromotionSectionComponent
  ],
  templateUrl: './home.html',
  styleUrls: ['./home.scss']
})
export class HomeComponent {}