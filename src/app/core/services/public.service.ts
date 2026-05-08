import { HttpClient } from "@angular/common/http";
import { inject, Injectable } from "@angular/core";
import { Observable } from "rxjs";
import { ApiResponse, Role, User } from "./auth.service";
import { environment } from "../../../environments/environment";
import { CategoryListResponse } from "../../features/articles/models/article.model";

export interface UpdateUserRequest {
  email?: string;
  firstName?: string;
  lastName?: string;
  bio?: string;
  avatarUrl?: string;
}

export interface HomeData {
  featured: any | null;
  breaking: any[];
  latest: any[];
  popular: any[];
  categories: any[];
}

@Injectable({
  providedIn: 'root'
})
export class PublicService {

    private http = inject(HttpClient);
    private baseUrl = environment.apiUrl + '/public';
    

  // ================ CATEGORIES
  getPublicCategoryList(): Observable<CategoryListResponse[]>{
    return this.http.get<CategoryListResponse[]>(`${this.baseUrl}/categories/list`)
  }

  getHomePage():Observable<ApiResponse<HomeData>> {
    return this.http.get<ApiResponse<HomeData>>(`${this.baseUrl}/home`);
  }

  getArticleBySlug(slug: string): Observable<ApiResponse<any>> {
    return this.http.get<ApiResponse<any>>(`${this.baseUrl}/articles/${slug}`);
  }

    
}