import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { PaintingService, Painting } from '../../core/services/painting.service';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-paintings-list',
  imports: [RouterLink, TranslatePipe],
  templateUrl: './paintings-list.html',
  styleUrl: './paintings-list.scss'
})
export class PaintingsListComponent implements OnInit {
  private paintingService = inject(PaintingService);
  auth = inject(AuthService);

  paintings = signal<Painting[]>([]);
  loading = signal(true);

  ngOnInit() {
  this.paintingService.list().subscribe({
    next: (res) => {
      // Filtrera bort sålda målningar
      this.paintings.set(res.paintings.filter((p) => !p.sold));
      this.loading.set(false);
    },
    error: () => this.loading.set(false)
  });
 }

  getImageUrl(filename: string): string {
    return this.paintingService.getImageUrl(filename, 'thumb');
  }
}
