import { Component, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { PaintingService, Painting } from '../../core/services/painting.service';
import { PaintingFormComponent } from './painting-form';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-painting-edit',
  imports: [PaintingFormComponent],
  template: `
    @if (loading()) {
      <p style="text-align:center; padding: 3rem;">Laddar...</p>
    } @else if (painting()) {
      <app-painting-form
        [painting]="painting()!"
        [loading]="submitting()"
        [submitLabel]="'PAINTINGS.UPDATE'"
        (submitForm)="onSubmit($event)"
      ></app-painting-form>
    }
  `
})
export class PaintingEditComponent implements OnInit {
  private paintingService = inject(PaintingService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private auth = inject(AuthService);
  private translate = inject(TranslateService);

  painting = signal<Painting | null>(null);
  loading = signal(true);
  submitting = signal(false);

  ngOnInit() {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.paintingService.get(id).subscribe({
      next: (res) => {
        const p = res.painting;
        const user = this.auth.currentUser();
        if (!user || p.user_id !== user.id) {
          alert(this.translate.instant('PAINTINGS.NOT_OWNER'));
          this.router.navigate(['/paintings']);
          return;
        }
        this.painting.set(p);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.router.navigate(['/paintings']);
      }
    });
  }

  onSubmit(formData: FormData) {
    const p = this.painting();
    if (!p) return;

    this.submitting.set(true);

    const title = (formData.get('title') as string)?.trim();
    const descriptionRaw = (formData.get('description') as string)?.trim();
    const priceRaw = formData.get('price') as string;
    const sizeRaw = (formData.get('size') as string)?.trim();

    if (!title) {
      alert(this.translate.instant('PAINTINGS.TITLE_REQUIRED'));
      this.submitting.set(false);
      return;
    }

    const price = priceRaw ? Number(priceRaw) : 0;
    if (!price || price <= 0 || isNaN(price)) {
      alert(this.translate.instant('PAINTINGS.PRICE_REQUIRED'));
      this.submitting.set(false);
      return;
    }

    const data = new FormData();
    data.append('title', title);
    if (descriptionRaw) data.append('description', descriptionRaw);
    data.append('price', String(price));
    if (sizeRaw) data.append('size', sizeRaw);

    const newImage = formData.get('image');
    if (newImage instanceof File && newImage.size > 0) {
      data.append('image', newImage);
    }

    this.paintingService.updateWithFormData(p.id, data).subscribe({
      next: () => {
        this.submitting.set(false);
        this.router.navigate(['/paintings', p.id]);
      },
      error: (err: any) => {
        this.submitting.set(false);
        console.error('Update error:', err);
        alert(this.translate.instant('PAINTINGS.UPDATE_FAILED') + ': ' + (err.error?.error || '?'));
      }
    });
  }
}
