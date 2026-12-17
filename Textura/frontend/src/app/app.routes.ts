import { Routes } from '@angular/router';
import { HomeComponent } from './pages/home/home';
import { LoginComponent } from './pages/login/login';
import { RegisterComponent } from './pages/register/register';
import { ProfileComponent } from './pages/profile/profile';
import { PaintingsListComponent } from './pages/paintings/paintings-list';
import { PaintingDetailComponent } from './pages/paintings/painting-detail';
import { PaintingNewComponent } from './pages/paintings/painting-new';
import { PaintingEditComponent } from './pages/paintings/painting-edit';
import { ContactComponent } from './pages/contact/contact';
import { CartComponent } from './pages/cart/cart';
import { CheckoutComponent } from './pages/cart/checkout';
import { OrderConfirmationComponent } from './pages/cart/order-confirmation';
import { authGuard } from './core/guards/auth.guard';
import { AdminComponent } from './pages/admin/admin';
import { adminGuard } from './core/guards/admin.guard';

export const routes: Routes = [
  { path: '', component: HomeComponent },
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },
  { path: 'profile', component: ProfileComponent, canActivate: [authGuard] },
  { path: 'paintings', component: PaintingsListComponent },
  { path: 'paintings/new', component: PaintingNewComponent, canActivate: [authGuard] },
  { path: 'paintings/:id/edit', component: PaintingEditComponent, canActivate: [authGuard] },
  { path: 'paintings/:id', component: PaintingDetailComponent },
  { path: 'contact', component: ContactComponent },
  { path: 'cart', component: CartComponent },
  { path: 'checkout', component: CheckoutComponent, canActivate: [authGuard] },
  { path: 'order/:id', component: OrderConfirmationComponent, canActivate: [authGuard] },
  { path: 'admin', component: AdminComponent, canActivate: [adminGuard] },
  { path: '**', redirectTo: '' }
];
