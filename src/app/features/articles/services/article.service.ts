import { HttpClient, HttpParams } from "@angular/common/http";
import { inject, Injectable, signal } from "@angular/core";
import { environment } from "../../../../environments/environment";
import { Observable, tap } from "rxjs";
import { ApiResponse, Page } from "../../../core/services/auth.service";
import { ArticleListResponse, Article } from "../models/article.model";

@Injectable({
    providedIn: 'root'
})

export class ArticleService{
    
    private http = inject(HttpClient);
    private apiUrl = `${environment.apiUrl}/articles`;

    public articles = signal<ArticleListResponse[]>([])
    public totalElements = signal(0)
    public loading = signal(false)

    // ====================== PUBLIC ======================
    getPublishedArticles(page = 0, size = 10, category?: string, search?: string): Observable<ApiResponse<Page<ArticleListResponse>>> {
        let params = new HttpParams()
            .set('page', page.toString())
            .set('size', size.toString());

        if (category) params = params.set('category', category);
        if (search) params = params.set('search', search)

        return this.http.get<ApiResponse<Page<ArticleListResponse>>>(`${this.apiUrl}/public`, { params })
    }
    
    getArticleBySlug(slug: string): Observable<ApiResponse<Article>> {
        return this.http.get<ApiResponse<Article>>(`${this.apiUrl}/public/${slug}`);
    }

    // ====================== ADMIN ======================
  getAllArticles(page = 0, size = 12): Observable<ApiResponse<Page<ArticleListResponse>>> {
    this.loading.set(true);
    const params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString());

    return this.http.get<ApiResponse<Page<ArticleListResponse>>>(`${this.apiUrl}/admin`, { params })
      .pipe(
        tap(response => {
          this.articles.set(response.data.content);
          this.totalElements.set(response.data.totalElements);
          this.loading.set(false);
        })
      );
  }
  
  getMyArticles(page = 0, size = 12, status?: string): Observable<ApiResponse<Page<ArticleListResponse>>> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString());

    if (status) params = params.set('status', status);

    return this.http.get<ApiResponse<Page<ArticleListResponse>>>(`${this.apiUrl}/my-articles`, { params });
  }

  createArticle(formData: FormData): Observable<ApiResponse<Article>> {
    return this.http.post<ApiResponse<Article>>(this.apiUrl, formData);
  }

  updateArticle(id: number, formData: FormData): Observable<ApiResponse<Article>> {
    return this.http.put<ApiResponse<Article>>(`${this.apiUrl}/${id}`, formData);
  }

  publishArticle(id: number, publishedAt?: string): Observable<ApiResponse<Article>> {
    return this.http.patch<ApiResponse<Article>>(`${this.apiUrl}/${id}/publish`, 
      publishedAt ? { publishedAt } : {});
  }

  deleteArticle(id: number): Observable<ApiResponse<void>> {
    return this.http.delete<ApiResponse<void>>(`${this.apiUrl}/${id}`);
  }
    
}