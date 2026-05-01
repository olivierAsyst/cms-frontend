import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { catchError, debounceTime, map, of, switchMap } from 'rxjs';
import { UserService } from '../../../core/services/user.service';

@Component({
  selector: 'app-register.component',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './register.component.html',
  styleUrl: './register.component.css',
})
export class RegisterComponent {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private userService = inject(UserService);
  private router = inject(Router);

  registerForm: FormGroup;
  isLoading = signal(false);
  errorMessage = signal<string | null>(null);
  successMessage = signal<string | null>(null);
  currentStep = signal(1);
  showPassword = signal(false);
  showConfirmPassword = signal(false);

  constructor(){
    this.registerForm = this.fb.group({
      // Étape 1: Informations personnelles
      firstName: ['', [Validators.required, Validators.maxLength(50)]],
      lastName: ['', [Validators.required, Validators.maxLength(50)]],
      
      // Étape 2: Identifiants
      username: ['', 
        [Validators.required, Validators.minLength(3), Validators.maxLength(50)], 
        [this.usernameValidator.bind(this)]
      ],
      email: ['', 
        [Validators.required, Validators.email], 
        [this.emailValidator.bind(this)]
      ],
      
      // Étape 3: Sécurité
      password: ['', [Validators.required, Validators.minLength(8)]],
      confirmPassword: ['', [Validators.required]]
    }, {
      validators: this.passwordMatchValidator
    });
  }

  passwordMatchValidator(g: AbstractControl): ValidationErrors | null {
    const password = g.get('password')?.value;
    const confirmPassword = g.get('confirmPassword')?.value;
    return password === confirmPassword ? null : { mismatch: true };
  }

  usernameValidator(control: AbstractControl) {
    if (!control.value || control.value.length < 3) {
      return of(null);
    }
    return this.userService.checkUsername(control.value).pipe(
      debounceTime(300),
      map(response => {
        const isTaken = response?.data === false;
        return isTaken ? { usernameTaken: true } : null;
      }),
      catchError(() => of({ usernameTaken: true }))
    );
  }

  emailValidator(control: AbstractControl) {
    const value = control.value?.trim();
    if (!value) {
      return of(null);
    }
    // if (!control.value || !control.valid ) {
    //   return of(null);
    // }

    return this.userService.checkEmail(control.value).pipe(
      debounceTime(300),
      map(response => {
        const isTaken = response?.data === false;
        return isTaken ? { emailTaken: true } : null;
      }),
      catchError(() => of({ emailTaken: true }))
    );
  }

  nextStep(): void {
    if (this.currentStep() === 1) {
      const step1Controls = ['firstName', 'lastName'];
      if (step1Controls.every(c => this.registerForm.get(c)?.valid)) {
        this.currentStep.set(2);
      } else {
        step1Controls.forEach(c => this.registerForm.get(c)?.markAsTouched());
      }
    } else if (this.currentStep() === 2) {
      const step2Controls = ['username', 'email'];
      if (step2Controls.every(c => this.registerForm.get(c)?.valid) &&
          !step2Controls.some(c => this.registerForm.get(c)?.pending)) {
        this.currentStep.set(3);
      } else {
        step2Controls.forEach(c => this.registerForm.get(c)?.markAsTouched());
      }
    }
  }

  prevStep(): void {
    if (this.currentStep() > 1) {
      this.currentStep.update(v => v - 1);
    }
  }

  onSubmit(): void {
    if (this.registerForm.invalid) {
      this.registerForm.markAllAsTouched();
      return;
    }
    
    this.isLoading.set(true);
    this.errorMessage.set(null);
    
    this.authService.register(this.registerForm.value).subscribe({
      next: (response) => {
        this.isLoading.set(false);
        this.successMessage.set('Inscription réussie ! Redirection vers le tableau de bord...');
        setTimeout(() => {
          this.router.navigate(['/dashboard']);
        }, 2000);
      },
      error: (error) => {
        this.isLoading.set(false);
        this.errorMessage.set(error.error?.message || "Erreur lors de l'inscription");
      }
    });
  }

  togglePasswordVisibility(field: 'password' | 'confirm'): void {
    if (field === 'password') {
      this.showPassword.update(v => !v);
    } else {
      this.showConfirmPassword.update(v => !v);
    }
  }

}
