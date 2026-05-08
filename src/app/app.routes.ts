import { Routes } from '@angular/router';
import { LoginComponent } from './features/auth/login/login.component';
import { RegisterComponent } from './features/auth/register/register.component';
import { DashboardComponent } from './features/dashboard/dashboard.component';
import { authGuard } from './core/guards/auth.guard';
import { UserComponent } from './features/user/user';
import { Layout } from './features/layout/layout';
import { guestGuard } from './core/guards/guest.guard';
import { ArticleListComponent } from './features/articles/article-list.component/article-list.component';
import { HomeComponent } from './features/public/home/home.component';
import { ArticleDetailComponent } from './features/public/article-detail/article-detail.component';

export const routes: Routes = [
    { path: '', component: HomeComponent },
    { path: 'articles/:slug', component: ArticleDetailComponent},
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
          },
          {
            path: 'articles',
            component: ArticleListComponent
          }
        ]
      },
      // Ajoute ici d'autres routes plus tard (articles, podcasts, etc.)
      // { path: 'articles', component: ArticlesComponent }
    ]
  },

  { path: '**', redirectTo: '/login' }
];
