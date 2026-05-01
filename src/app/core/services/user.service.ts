import { HttpClient } from "@angular/common/http";
import { inject, Injectable } from "@angular/core";
import { Observable } from "rxjs";
import { ApiResponse, Role, User } from "./auth.service";
import { environment } from "../../../environments/environment";

export interface UpdateUserRequest {
  email?: string;
  firstName?: string;
  lastName?: string;
  bio?: string;
  avatarUrl?: string;
}

@Injectable({
  providedIn: 'root'
})
export class UserService {
    private http = inject(HttpClient);
    private apiUrl = environment.apiUrl + '/users';
    private apiUrlForRoles = environment.apiUrl + '/roles';
    
    getProfile(): Observable<User> {
        return this.http.get<User>(`${this.apiUrl}/profile`);
    }

    updateProfile(request: UpdateUserRequest): Observable<User> {
        return this.http.put<User>(`${this.apiUrl}/profile`, request);
    }

    checkUsername(username: string): Observable<{ success: boolean; data: boolean }> {
        return this.http.get<{ success: boolean; data: boolean }>(
            `${this.apiUrl}/check-username?username=${username}`
        );
    }

    checkEmail(email: string): Observable<{ success: boolean; data: boolean }> {
        return this.http.get<{ success: boolean; data: boolean }>(
            `${this.apiUrl}/check-email?email=${email}`
        );
    }
    // Admin endpoints
    getAllUsers(): Observable<ApiResponse<User[]>> {
        return this.http.get<ApiResponse<User[]>>(`${this.apiUrl}/admin/all`);
    }
  
    getUserById(id: number): Observable<ApiResponse<User>> {
        return this.http.get<ApiResponse<User>>(`${this.apiUrl}/admin/${id}`);
    }
    
    deleteUser(id: number): Observable<void> {
        return this.http.delete<void>(`${this.apiUrl}/admin/${id}`);
    }
  
    toggleUserStatus(id: number, enabled: boolean): Observable<void> {
        return this.http.patch<void>(`${this.apiUrl}/admin/${id}/toggle-status?enabled=${enabled}`, {});
  }

  changeUserRole(userId: number, idRole: number): Observable<void> {
    return this.http.patch<void>(`${this.apiUrl}/admin/${userId}/change-role?idRole=${idRole}`, {});
  }

  getAllRoles(): Observable<ApiResponse<Role[]>> {
    return this.http.get<ApiResponse<Role[]>>(`${this.apiUrlForRoles}/admin/all`);
  }

  getRoleById(id: number): Observable<ApiResponse<Role>> {
    return this.http.get<ApiResponse<Role>>(`${this.apiUrlForRoles}/admin/${id}`);
  }
    
}