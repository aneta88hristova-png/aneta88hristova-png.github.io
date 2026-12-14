import { Component, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { PaintingService, Painting } from '../../core/services/painting.service';
import { AuthService } from '../../core/services/auth.service';
import { CartService } from '../../core/services/cart.service';

@Component({
  selector: 'app-painting-detail',
  imports: [RouterLink, TranslatePipe],
  templateUrl: './painting-detail.html',
  styleUrl: './painting-detail.scss'
})
export class PaintingDetailComponent implements OnInit {
  private paintingService = inject(PaintingService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  auth = inject(AuthService);
  cart = inject(CartService);

  painting = signal<Painting | null>(null);
  loading = signal(true);

  ngOnInit() {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.paintingService.get(id).subscribe({
      next: (res) => {
        this.painting.set(res.painting);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }

  getImageUrl(size: 'original' | 'large'): string {
    const p = this.painting();
    return p ? this.paintingService.getImageUrl(p.image_filename, size) : '';
  }

  isOwner(): boolean {
    const p = this.painting();
    const user = this.auth.currentUser();
    return !!(p && user && p.user_id === user.id);
  }

  addToCart() {
    const p = this.painting();
    if (p) {
      this.cart.add(p);
      alert('Målningen lades i vagnen!');
    }
  }

  inCart(): boolean {
    const p = this.painting();
    return p ? this.cart.has(p.id) : false;
  }

  onDelete() {
    if (!confirm('Är du säker på att du vill ta bort målningen?')) return;
    const p = this.painting();
    if (!p) return;

    this.paintingService.delete(p.id).subscribe({
      next: () => this.router.navigate(['/paintings']),
      error: (err: any) => alert('Kunde inte ta bort: ' + (err.error?.error || 'okänt fel'))
    });
  }
}
