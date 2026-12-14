import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { PaintingService } from '../../core/services/painting.service';
import { PaintingFormComponent } from './painting-form';

@Component({
  selector: 'app-painting-new',
  imports: [PaintingFormComponent],
  template: `
    <app-painting-form
      [loading]="loading()"
      (submitForm)="onSubmit($event)"
    ></app-painting-form>
  `
})
export class PaintingNewComponent {
  private paintingService = inject(PaintingService);
  private router = inject(Router);

  loading = signal(false);

  onSubmit(formData: FormData) {
    this.loading.set(true);

    this.paintingService.create(formData).subscribe({
      next: (res) => {
        this.loading.set(false);
        this.router.navigate(['/paintings', res.painting.id]);
      },
      error: (err) => {
        this.loading.set(false);
        alert('Kunde inte skapa: ' + (err.error?.error || 'okänt fel'));
      }
    });
  }
}
