import { Component, inject, OnInit, signal } from '@angular/core';
import { PublicService } from '../../../core/services/public.service';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';

@Component({
  selector: 'app-article-detail.component',
  imports: [CommonModule, RouterLink],
  templateUrl: './article-detail.component.html',
  styleUrl: './article-detail.component.css',
})
export class ArticleDetailComponent implements OnInit {

  private publicService = inject(PublicService)
  private route = inject(ActivatedRoute)
  private sanitizer = inject(DomSanitizer)
  
  article = signal<any>(null);
  loading = signal(true);
  error = signal(false);

  sanitizedContent = signal<SafeHtml>('');

  ngOnInit(): void {
    const slug = this.route.snapshot.paramMap.get('slug');
    if(slug){
      this.loadArticle(slug);
    }else {
      this.error.set(true);
      this.loading.set(false);
    }
  }

  loadArticle(slug: string) {
    this.loading.set(true);
    this.error.set(false);

    this.publicService.getArticleBySlug(slug).subscribe({
      next: (response) => {
        const articleData = response.data;
        this.article.set(articleData);
        
        // Sécuriser le contenu HTML
        this.sanitizedContent.set(
          this.sanitizer.bypassSecurityTrustHtml(articleData.content || '')
        );
        
        this.loading.set(false);
      },
      error: (err) => {
        console.error(err);
        this.error.set(true);
        this.loading.set(false);
      }
    });
  }

  // loadArticle(slug: string) {
  //   this.publicService.getArticleBySlug(slug).subscribe({
  //     next: (res) => {
  //       this.article.set(res.data);
  //       this.loading.set(false);
  //     },
  //     error: (err) => {
  //       console.error(err);
  //       this.error.set(true);
  //       this.loading.set(false);
  //     }
  //   });
  // }

}
