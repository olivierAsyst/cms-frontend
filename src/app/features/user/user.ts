import { Component, OnInit } from '@angular/core';
import { UserService } from '../../core/services/user.service';
import { User, Role } from '../../core/services/auth.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-user',
  imports: [CommonModule],
  templateUrl: './user.html',
  styleUrl: './user.css',
})
export class UserComponent implements OnInit {
  users: User[] = [];
  roles: Role[] = [];
  loading = false;
  rolesLoading = false;
  error: string | null = null;
  selectedRoles: { [userId: number]: number } = {};
  changingRole: { [userId: number]: boolean } = {};

  constructor(private userService: UserService) {}

  ngOnInit(): void {
    this.loadUsers();
    this.loadRoles();
  }

  loadUsers(): void {
    this.loading = true;
    this.error = null;
    
    this.userService.getAllUsers().subscribe({
      next: (users) => {
        this.users = users.data;
        this.loading = false;
      },
      error: (err) => {
        this.error = 'Erreur lors du chargement des utilisateurs';
        this.loading = false;
        console.error('Erreur lors du chargement des utilisateurs:', err);
      }
    });
  }

  changeUserRole(userId: number, idRole: number): void {
    this.changingRole[userId] = true;
    this.userService.changeUserRole(userId, idRole).subscribe({
      next: () => {
        this.changingRole[userId] = false;
        this.loadUsers(); // Recharger la liste après la modification
      },
      error: (err) => {
        this.changingRole[userId] = false;
        console.error('Erreur lors du changement de rôle:', err);
      }
    });
  }

  toggleUserStatus(userId: number, enabled: boolean): void {
    this.userService.toggleUserStatus(userId, enabled).subscribe({
      next: () => {
        this.loadUsers(); // Recharger la liste après la modification
      },
      error: (err) => {
        console.error('Erreur lors du changement de statut:', err);
      }
    });
  }

  deleteUser(userId: number): void {
    if (confirm('Êtes-vous sûr de vouloir supprimer cet utilisateur ?')) {
      this.userService.deleteUser(userId).subscribe({
        next: () => {
          this.loadUsers(); // Recharger la liste après la suppression
        },
        error: (err) => {
          console.error('Erreur lors de la suppression de l\'utilisateur:', err);
        }
      });
    }
  }

  loadRoles(): void {
    this.rolesLoading = true;
    this.userService.getAllRoles().subscribe({
      next: (response) => {
        this.roles = response.data;
        this.rolesLoading = false;
        // Initialize selected roles with current user roles
        this.initializeSelectedRoles();
      },
      error: (err) => {
        console.error('Erreur lors du chargement des rôles:', err);
        this.rolesLoading = false;
      }
    });
  }

  private initializeSelectedRoles(): void {
    this.users.forEach(user => {
      if (user.authorities && user.authorities.length > 0) {
        // Take the first authority as the selected role
        this.selectedRoles[user.id] = user.authorities[0].id;
      }
    });
  }

  onRoleChange(userId: number, roleId: number): void {
    this.selectedRoles[userId] = roleId;
    this.changeUserRole(userId, roleId);
  }

  getCurrentRoleName(userId: number): string {
    const user = this.users.find(u => u.id === userId);
    if (user && user.authorities && user.authorities.length > 0) {
      return user.authorities[0].authority;
    }
    return 'Non défini';
  }

}

