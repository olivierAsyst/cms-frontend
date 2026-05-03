import { HttpClient } from "@angular/common/http";
import { inject, Injectable, signal } from "@angular/core";
import { Router } from "@angular/router";
import { catchError, map, Observable, tap, throwError } from "rxjs";
import { environment } from "../../../environments/environment";

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  timestamp: string;
}

export interface Page<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;           // page actuelle
  first: boolean;
  last: boolean;
  numberOfElements: number;
  empty: boolean;
}

export interface LoginRequest {
  username: string;
  password: string;
  rememberMe: boolean;
}

export interface RegisterRequest {
  username: string;
  email: string;
  password: string;
  confirmPassword: string;
  firstName: string;
  lastName: string;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  tokenType: string;
  expiresIn: number;
  user: {
    id: number;
    username: string;
    email: string;
    fullName: string;
    avatarUrl: string;
    role: string;
  };
}

export interface User {
  id: number;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  fullName: string;
  avatarUrl: string;
  bio: string;
  authorities: { id: number; authority: string }[];
  enabled: boolean;
  accountNonLocked: boolean;
}

export interface Role {
  id: number;
  name: string;
  description: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
    private http = inject(HttpClient)
    private router = inject(Router)

    private apiUrl = `${environment.apiUrl}`;

    public currentUser = signal<AuthResponse['user'] | null>(null);
    public isAuthenticated = signal<boolean>(false);

    constructor() {
        this.loadStoredUser();
    }

    isLoggedIn(): boolean {
        const token = localStorage.getItem('accessToken');
        const userStr = localStorage.getItem('user')
        if(token && userStr) {
            try {
                const user = JSON.parse(userStr);
                this.currentUser.set(user);
                this.isAuthenticated.set(true);
                return true;
            } catch (error) {
                this.clearAuthData();
                return false;
            }
        }
        return false;
    }
    
    private loadStoredUser() {
        this.isLoggedIn();
    }

    register(request: RegisterRequest): Observable<AuthResponse>{
        return this.http.post<ApiResponse<AuthResponse>>(`${this.apiUrl}/auth/register`, request)
            .pipe(
                map(response => response.data),
                tap(response => this.handleAuthResponse(response))
            );
    }
    
    login(request: LoginRequest): Observable<AuthResponse> {
        return this.http.post<ApiResponse<AuthResponse>>(`${this.apiUrl}/auth/login`, request)
            .pipe(
                map(response => response.data),
                tap(response => {
                    this.handleAuthResponse(response)
                }),
                catchError(err => {
                    console.error('Login ERROR details:', {
                        status: err.status,
                        statusText: err.statusText,
                        url: err.url,
                        error: err.error
                    });
                    return throwError(() => err);
                })
            );
    }

    refreshToken(): Observable<AuthResponse>{
        const refreshToken = localStorage.getItem(`refreshToken`);
        if (!refreshToken) {
            return throwError(() => new Error('No refresh token'));
        }
    
        return this.http.post<AuthResponse>(`${this.apiUrl}/auth/refresh`, { refreshToken })
            .pipe(
                tap(response => this.handleAuthResponse(response))
            );
    }

    logout(): void {
        const refreshToken = localStorage.getItem('refreshToken');
        if (refreshToken) {
        this.http.post(`${this.apiUrl}/auth/logout`, { refreshToken }).subscribe({
            error: (err) => console.error('Logout error:', err)
        });
        }
        
        this.clearAuthData();
        this.router.navigate(['/login']);
    }

    changePassword(oldPassword: string, newPassword: string, confirmPassword: string): Observable<any> {
        return this.http.post(`${this.apiUrl}/auth/change-password`, {
            oldPassword,
            newPassword,
            confirmPassword
        });
    }
  
    getCurrentUser(): Observable<User> {
        return this.http.get<User>(`${this.apiUrl}/auth/me`);
    }

    private handleAuthResponse(response: AuthResponse): void {
        localStorage.setItem('accessToken', response.accessToken);
        localStorage.setItem('refreshToken', response.refreshToken);
        localStorage.setItem('user', JSON.stringify(response.user));
        this.currentUser.set(response.user);
        this.isAuthenticated.set(true);
    }

    private clearAuthData(): void {
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        localStorage.removeItem('user');
        this.currentUser.set(null);
        this.isAuthenticated.set(false);
    }

    getToken(): string | null {
        return localStorage.getItem('accessToken');
    }

    hasRole(role: string): boolean {
        const user = this.currentUser();
        return user?.role === role;
    }
}
