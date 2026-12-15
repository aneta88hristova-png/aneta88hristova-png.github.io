import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { PaintingService, Painting } from '../../core/services/painting.service';

@Component({
  selector: 'app-home',
  imports: [RouterLink, TranslatePipe],
  templateUrl: './home.html',
  styleUrl: './home.scss'
})
export class HomeComponent implements OnInit {
  private paintingService = inject(PaintingService);

  featured = signal<Painting[]>([]);
  loading = signal(true);

  ngOnInit() {
    this.paintingService.list().subscribe({
      next: (res) => {
        // Filtrera bort sålda, ta de 3 senaste
        this.featured.set(res.paintings.filter((p) => !p.sold).slice(0, 3));
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }

  getImageUrl(filename: string, size: 'original' | 'large' | 'thumb' = 'large'): string {
    return this.paintingService.getImageUrl(filename, size);
  }
}
