import { Routes } from '@angular/router';
import { LoginComponent } from './components/login/login';
import { RegisterComponent } from './components/register/register';
import { CartComponent } from './components/cart/cart';
import { PaymentMethodComponent } from './components/payment-method/payment-method';
import { ClientOrdersHistoryComponent } from './components/commande/commande';
import { HomeComponent } from './components/home/home';
import { ListProduit } from './components/list-produit/list-produit';
import { ProduitsDetails } from './components/produits-details/produits-details';

export const routes: Routes = [
  { path: '', component: HomeComponent },
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },
  { path: 'listproduit', component: ListProduit },
  { path: 'cart', component: CartComponent },
  { path: 'payement-method', component: PaymentMethodComponent },
  { path: 'commande', component: ClientOrdersHistoryComponent },
  { path: 'produits-details/:id',component: ProduitsDetails },
  { path: '**', redirectTo: '' }
];