import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthResponse, AuthService } from '../../core/services/auth.service';
import { UserService } from '../../core/services/user.service';

@Component({
  selector: 'app-dashboard.component',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css',
})
export class DashboardComponent {
  private authService = inject(AuthService);
  private userService = inject(UserService);
  private fb = inject(FormBuilder);
  
  user = signal<AuthResponse['user'] | null>(null);
  showProfileModal = signal(false);
  showPasswordModal = signal(false);
  isLoading = signal(false);
  successMessage = signal<string | null>(null);
  errorMessage = signal<string | null>(null);
  showUserMenu = signal(false);

  profileForm: FormGroup;
  passwordForm: FormGroup;

  stats = signal({
    totalArticles: 0,
    totalPodcasts: 0,
    totalViews: 0,
    newSubscribers: 0,
    recentActivity: [] as any[]
  });

  constructor() {
    this.profileForm = this.fb.group({
      firstName: ['', [Validators.required, Validators.maxLength(50)]],
      lastName: ['', [Validators.required, Validators.maxLength(50)]],
      email: ['', [Validators.required, Validators.email]],
      bio: ['', [Validators.maxLength(1000)]],
      avatarUrl: ['']
    });
    
    this.passwordForm = this.fb.group({
      oldPassword: ['', [Validators.required]],
      newPassword: ['', [Validators.required, Validators.minLength(8)]],
      confirmPassword: ['', [Validators.required]]
    }, {
      validators: this.passwordMatchValidator
    });
  }

  ngOnInit(): void {
    this.user.set(this.authService.currentUser());
    this.loadUserData();
    this.loadStats();
  }

  passwordMatchValidator(g: FormGroup) {
    return g.get('newPassword')?.value === g.get('confirmPassword')?.value
      ? null : { mismatch: true };
  }
  
  loadUserData(): void {
    this.userService.getProfile().subscribe({
      next: (user) => {
        this.profileForm.patchValue({
          firstName: user.firstName,
          lastName: user.lastName,
          email: user.email,
          bio: user.bio,
          avatarUrl: user.avatarUrl
        });
      },
      error: (error) => console.error('Error loading user data:', error)
    });
  }

  loadStats(): void {
    // Simuler des statistiques - à remplacer par les vrais endpoints
    setTimeout(() => {
      this.stats.set({
        totalArticles: 47,
        totalPodcasts: 23,
        totalViews: 15890,
        newSubscribers: 128,
        recentActivity: [
          { action: 'Article publié: "Nouveautés en Afrique"', date: 'Il y a 2 heures' },
          { action: 'Podcast ajouté: "Interview exclusive"', date: 'Il y a 5 heures' },
          { action: 'Commentaire sur "Politique africaine"', date: 'Hier' }
        ]
      });
    }, 500);
  }

  updateProfile(): void {
    if (this.profileForm.invalid) {
      this.profileForm.markAllAsTouched();
      return;
    }
    
    this.isLoading.set(true);
    this.userService.updateProfile(this.profileForm.value).subscribe({
      next: (user) => {
        this.isLoading.set(false);
        this.successMessage.set('Profil mis à jour avec succès');
        setTimeout(() => this.successMessage.set(null), 3000);
        this.showProfileModal.set(false);
        this.user.set(this.authService.currentUser());
      },
      error: (error) => {
        this.isLoading.set(false);
        this.errorMessage.set(error.error?.message || 'Erreur lors de la mise à jour');
        setTimeout(() => this.errorMessage.set(null), 3000);
      }
    });
  }
  
  changePassword(): void {
    if (this.passwordForm.invalid) {
      this.passwordForm.markAllAsTouched();
      return;
    }
    
    this.isLoading.set(true);
    this.authService.changePassword(
      this.passwordForm.get('oldPassword')?.value,
      this.passwordForm.get('newPassword')?.value,
      this.passwordForm.get('confirmPassword')?.value
    ).subscribe({
      next: () => {
        this.isLoading.set(false);
        this.successMessage.set('Mot de passe changé avec succès');
        setTimeout(() => this.successMessage.set(null), 3000);
        this.showPasswordModal.set(false);
        this.passwordForm.reset();
      },
      error: (error) => {
        this.isLoading.set(false);
        this.errorMessage.set(error.error?.message || 'Erreur lors du changement de mot de passe');
        setTimeout(() => this.errorMessage.set(null), 3000);
      }
    });
  }
  
  logout(): void {
    this.authService.logout();
  }
  
  getInitials(): string {
    const user = this.user();
    if (!user) return 'U';
    return user.fullName.split(' ').map(n => n[0]).join('').toUpperCase();
  }
  
  getGradientColor(): string {
    const colors = [
      'from-primary to-orange-600',
      'from-secondary to-blue-800',
      'from-accent to-blue-600'
    ];
    return colors[Math.floor(Math.random() * colors.length)];
  }

toggleUserMenu(): void {
  this.showUserMenu.update(v => !v);
}

openProfileModal(): void {
  this.showUserMenu.set(false);
  this.showProfileModal.set(true);
}

openPasswordModal(): void {
  this.showUserMenu.set(false);
  this.showPasswordModal.set(true);
}

// menuItems = [
//   { path: '/dashboard', label: 'Tableau de bord', icon: 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6' },
//   { path: '/articles', label: 'Articles', icon: 'M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z' },
//   { path: '/podcasts', label: 'Podcasts', icon: 'M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z' },
//   { path: '/categories', label: 'Catégories', icon: 'M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l5 5a2 2 0 01.586 1.414V19a2 2 0 01-2 2H7a2 2 0 01-2-2V5a2 2 0 012-2z' },
//   { path: '/dashboard/users', label: 'Utilisateurs', icon: 'M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z' }
// ];

}
