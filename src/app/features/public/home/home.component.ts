import { CommonModule } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ArticleService } from '../../articles/services/article.service';
import { PublicService, HomeData } from '../../../core/services/public.service';

@Component({
  selector: 'app-home.component',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css',
})
export class HomeComponent implements OnInit {

  private publicService = inject(PublicService)

  homeData = signal<HomeData>({ 
    featured: null,
    breaking: [],
    latest: [],
    popular: [],
    categories: []
  });

  loading = signal(true)

  ngOnInit(): void {
    this.loadHomePage();
  }

  loadHomePage() {
    this.publicService.getHomePage().subscribe({
      next: (response) => {
        this.homeData.set(response.data);
        this.loading.set(false);
      },
      error: (error) => {
        console.error('Erreur lors du chargement de la homepage', error);
        this.loading.set(false);
      }
    });
  }
}
