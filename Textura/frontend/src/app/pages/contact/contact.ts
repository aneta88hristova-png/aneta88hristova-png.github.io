import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { ContactService } from '../../core/services/contact.service';

@Component({
  selector: 'app-contact',
  imports: [FormsModule, TranslatePipe],
  templateUrl: './contact.html',
  styleUrl: './contact.scss'
})
export class ContactComponent {
  private contactService = inject(ContactService);
  private translate = inject(TranslateService);

  name = '';
  email = '';
  subject = '';
  message = '';

  loading = signal(false);
  success = signal(false);
  error = signal<string | null>(null);

  onSubmit() {
    this.error.set(null);
    this.success.set(false);

    if (!this.name || this.name.trim().length < 2) {
      this.error.set('CONTACT_PAGE.NAME_TOO_SHORT');
      return;
    }
    if (!this.email || !this.email.includes('@')) {
      this.error.set('CONTACT_PAGE.INVALID_EMAIL');
      return;
    }
    if (!this.subject || this.subject.trim().length < 2) {
      this.error.set('CONTACT_PAGE.SUBJECT_TOO_SHORT');
      return;
    }
    if (!this.message || this.message.trim().length < 10) {
      this.error.set('CONTACT_PAGE.MESSAGE_TOO_SHORT');
      return;
    }

    this.loading.set(true);

    this.contactService.sendMessage({
      name: this.name,
      email: this.email,
      subject: this.subject,
      message: this.message
    }).subscribe({
      next: () => {
        this.loading.set(false);
        this.success.set(true);
        this.name = '';
        this.email = '';
        this.subject = '';
        this.message = '';
      },
      error: (err) => {
        this.loading.set(false);
        this.error.set(err.error?.error || 'CONTACT_PAGE.FAILED');
      }
    });
  }
}
