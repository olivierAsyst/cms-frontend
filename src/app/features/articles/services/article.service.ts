import { HttpClient, HttpParams } from "@angular/common/http";
import { inject, Injectable, signal } from "@angular/core";
import { environment } from "../../../../environments/environment";
import { Observable, tap } from "rxjs";
import { ApiResponse, Page } from "../../../core/services/auth.service";
import { ArticleListResponse, Article, CategoryListResponse } from "../models/article.model";

@Injectable({
    providedIn: 'root'
})

export class ArticleService{
    
  private http = inject(HttpClient);
  private baseUrl = `${environment.apiUrl}/articles`;

    // Signals
  public articles = signal<ArticleListResponse[]>([]);
  public loading = signal<boolean>(false);
  public totalElements = signal<number>(0);

  // ==================== BACK OFFICE ====================

    getPublishedArticles(page = 0, size = 10, category?: string, search?: string): Observable<ApiResponse<Page<ArticleListResponse>>> {
        let params = new HttpParams()
            .set('page', page.toString())
            .set('size', size.toString());

        if (category) params = params.set('category', category);
        if (search) params = params.set('search', search)

        return this.http.get<ApiResponse<Page<ArticleListResponse>>>(`${this.baseUrl}/public`, { params })
    }
    
    getArticleBySlug(slug: string): Observable<ApiResponse<Article>> {
        return this.http.get<ApiResponse<Article>>(`${this.baseUrl}/public/${slug}`);
    }

getAllArticles(
  page: number = 0,
  size: number = 12,
  status?: string,
  categoryId?: number,
  featured?: boolean,
  authorUsername?: string,
  myArticlesOnly?: boolean
): Observable<ApiResponse<Page<ArticleListResponse>>> {
    this.loading.set(true);
    let params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString());

    if(status) params = params.set('status', status);
    if (categoryId) params = params.set('categoryId', categoryId.toString());
    if (featured !== undefined) params = params.set('featured', featured.toString());
    if (authorUsername) params = params.set('authorUsername', authorUsername); // si tu l'ajoutes côté backend
    if (myArticlesOnly) params = params.set('myArticlesOnly', myArticlesOnly.toString());

    return this.http.get<ApiResponse<Page<ArticleListResponse>>>(`${this.baseUrl}/admin`, { params })
      .pipe(
        tap(response => {
          this.articles.set(response.data.content);
          this.totalElements.set(response.data.totalElements);
          this.loading.set(false);
        })
      );
  }

  getMyArticles(page: number = 0, size: number = 12, status?: string): Observable<ApiResponse<Page<ArticleListResponse>>> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString());

    if (status) params = params.set('status', status);

    return this.http.get<ApiResponse<Page<ArticleListResponse>>>(`${this.baseUrl}/my-articles`, { params })
      .pipe(
        tap(reponse => {
          this.articles.set(reponse.data.content);
          this.totalElements.set(reponse.data.totalElements);
          this.loading.set(false);
        })
      );
  }

  deleteArticle(id: number): Observable<ApiResponse<void>> {
    return this.http.delete<ApiResponse<void>>(`${this.baseUrl}/${id}`);
  }

  publishArticle(id: number): Observable<ApiResponse<Article>> {
    return this.http.patch<ApiResponse<Article>>(`${this.baseUrl}/${id}/publish`, {});
  }    

  // ====================== ADMIN ======================

  createArticle(formData: FormData): Observable<ApiResponse<Article>> {
    return this.http.post<ApiResponse<Article>>(this.baseUrl, formData);
  }

  updateArticle(id: number, formData: FormData): Observable<ApiResponse<Article>> {
    return this.http.put<ApiResponse<Article>>(`${this.baseUrl}/${id}`, formData);
  }

  // ================== PUBLIC ========================

    
}