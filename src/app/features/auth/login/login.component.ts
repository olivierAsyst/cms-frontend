import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { HttpErrorResponse } from '@angular/common/http';

@Component({
  selector: 'app-login.component',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css',
})
export class LoginComponent {
 private fb = inject(FormBuilder);
 private authService = inject(AuthService);
 private router = inject(Router);

  loginForm: FormGroup;
  isLoading = signal<boolean>(false);
  errorMessage = signal<string | null>(null);
  showPassword = signal<boolean>(false);

  constructor() {
    this.loginForm = this.fb.group({
      username: ['', [Validators.required]],
      password: ['', [Validators.required, Validators.minLength(8)]],
      rememberMe: [false]
    });
  }

  onSubmit(): void {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;    
    }

    this.isLoading.set(true);
    this.errorMessage.set(null);

    this.authService.login(this.loginForm.value).subscribe({
      next: () => {
        this.router.navigate(['/dashboard']);
      },
      error: (error: HttpErrorResponse) =>{
        console.error('Full error:', error);
        let msg = 'Une erreur est survenue';
        
        if (error.error?.data?.message) {
          msg = error.error.data.message;
        } else if (error.error?.data?.error) {           // parfois Spring renvoie {error: "..."}
          msg = error.error.data.error;
        } else if (error.status === 401) {
          msg = 'Identifiants incorrects';
        } else if (error.status === 0) {
          msg = 'Impossible de contacter le serveur (CORS ou serveur arrêté ?)';
        }

        this.errorMessage.set(msg);
        this.isLoading.set(false);
      }
    })
  }

  togglePasswordVisibility(): void{
    this.showPassword.update(v => !v);
  }


}
