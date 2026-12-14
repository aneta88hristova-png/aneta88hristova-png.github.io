import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { ContactService } from '../../core/services/contact.service';

@Component({
  selector: 'app-footer',
  imports: [TranslatePipe, FormsModule],
  templateUrl: './footer.html',
  styleUrl: './footer.scss'
})
export class FooterComponent {
  private contactService = inject(ContactService);
  private translate = inject(TranslateService);

  year = new Date().getFullYear();
  email = '';
  loading = signal(false);
  success = signal(false);
  error = signal<string | null>(null);

  subscribe() {
    this.error.set(null);
    this.success.set(false);

    if (!this.email || !this.email.includes('@')) {
      this.error.set('CONTACT.INVALID_EMAIL');
      return;
    }

    this.loading.set(true);

    this.contactService.subscribe({ email: this.email }).subscribe({
      next: () => {
        this.loading.set(false);
        this.success.set(true);
        this.email = '';
      },
      error: (err) => {
        this.loading.set(false);
        if (err.status === 409) {
          this.error.set('SUBSCRIBE.ALREADY');
        } else {
          this.error.set(err.error?.error || 'SUBSCRIBE.FAILED');
        }
      }
    });
  }
}
