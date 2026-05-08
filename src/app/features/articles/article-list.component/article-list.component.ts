import { CommonModule, DatePipe } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ArticleService } from '../services/article.service';
import { FormsModule } from '@angular/forms';
import { PublicService } from '../../../core/services/public.service';
import { CategoryListResponse } from '../models/article.model';

@Component({
  selector: 'app-article-list.component',
  imports: [CommonModule, RouterLink, FormsModule],
  providers: [DatePipe],
  templateUrl: './article-list.component.html',
  styleUrl: './article-list.component.css',
})
export class ArticleListComponent implements OnInit {

  private articleService = inject(ArticleService);
  private publicService = inject(PublicService)
  
  articles = this.articleService.articles;
  loading = this.articleService.loading;

  currentPage = signal(0);
  totalPages = signal(0);

  categoriess = signal<CategoryListResponse[]>([]);

  selectedStatus = signal<string>('');
  selectedCategory = signal<number | null>(null);
  selectedFeatured = signal<boolean | null>(null);
  myArticlesOnly = signal<boolean>(false);

  statuses = ['PUBLISHED', 'DRAFT', 'PENDING', 'ARCHIVED'];

  loadCategories(){
    this.publicService.getPublicCategoryList().subscribe({
      next: (data) => {
        this.categoriess.set(data)
      },
      error: (err) => {
        console.error('Erreur lors du chargement des catégories', err);
      }
    })
  }


  categories = [ // Tu peux charger dynamiquement plus tard
    { id: 1, name: 'Politique' },
    { id: 2, name: 'Économie' },
    { id: 3, name: 'Société' },
    { id: 4, name: 'Sport' },
    // ...
  ];
  

  ngOnInit(): void {
    this.loadArticles(0);
    this.loadCategories();
  }

  loadArticles(page: number) {
    this.currentPage.set(page);
    this.articleService.getAllArticles(
      page, 
      12,
      this.selectedStatus() || undefined,
      this.selectedCategory() || undefined,
      this.selectedFeatured() ?? undefined,
      undefined,
      this.myArticlesOnly()
    ).subscribe({
      next: (response) => {
        this.totalPages.set(response.data.totalPages || 1);
      },
      error: (err) => {
        console.log('Erreur lors du chargement des articles', err);
        this.loading.set(false);
      }
    });
  }

  onFilterChange(){
    this.loadArticles(0);
  }

  resetFilters(){
    this.selectedStatus.set('');
    this.selectedCategory.set(null);
    this.selectedFeatured.set(null);
    this.myArticlesOnly.set(false);
    this.loadArticles(0);
  }

  onDelete(id: number, title: string) {
    if (confirm(`Voulez-vous vraiment supprimer l'article : "${title}" ?`)) {
      this.articleService.deleteArticle(id).subscribe({
        next: () => {
          alert('Article supprimé avec succès');
          this.loadArticles(this.currentPage());
        },
        error: (err) => {
          console.error(err);
          alert('Erreur lors de la suppression');
        }
      });
    }
  }

  onPublish(id: number, title: string) {
    if (confirm(`Publier l'article : "${title}" ?`)) {
      this.articleService.publishArticle(id).subscribe({
        next: () => {
          alert('Article publié avec succès');
          this.loadArticles(this.currentPage());
        },
        error: (err) => {
          console.error(err);
          alert('Erreur lors de la publication');
        }
      });
    }
  }

  getStatusClass(status: string):  string {
    switch(status){
      case 'PUBLISHED': return 'bg-green-100 text-green-800';
      case 'DRAFT': return 'bg-gray-100 text-gray-700';
      case 'PENDING': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  }

}
