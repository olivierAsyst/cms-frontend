import { Routes } from '@angular/router';
import { LoginComponent } from './features/auth/login/login.component';
import { RegisterComponent } from './features/auth/register/register.component';
import { DashboardComponent } from './features/dashboard/dashboard.component';
import { authGuard } from './core/guards/auth.guard';
import { UserComponent } from './features/user/user';
import { Layout } from './features/layout/layout';
import { guestGuard } from './core/guards/guest.guard';

export const routes: Routes = [
    { path: '', redirectTo: '/login', pathMatch: 'full' },
    { path: 'login', canActivate: [guestGuard], component: LoginComponent },
    { path: 'register', canActivate: [guestGuard], component: RegisterComponent },

  // ====================== ZONE AUTHENTIFIÉE ======================
  {
    path: '',
    component: Layout,
    canActivate: [authGuard],
    children: [
      {
        path: 'dashboard',
        component: DashboardComponent,
        title: 'Dashboard'
      },
      {
        path: 'admin',
        children: [
          { 
            path: '', 
            redirectTo: 'dashboard', 
            pathMatch: 'full' 
          },
          {
            path: 'dashboard',
            component: DashboardComponent
          },
          {
            path: 'users',
            component: UserComponent
          }
        ]
      },
      // Ajoute ici d'autres routes plus tard (articles, podcasts, etc.)
      // { path: 'articles', component: ArticlesComponent }
    ]
  },

  { path: '**', redirectTo: '/login' }
];
