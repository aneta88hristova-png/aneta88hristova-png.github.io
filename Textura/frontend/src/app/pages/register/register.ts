import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-register',
  imports: [FormsModule, RouterLink, TranslatePipe],
  templateUrl: './register.html',
  styleUrl: './register.scss'
})
export class RegisterComponent {
  private auth = inject(AuthService);
  private router = inject(Router);

  email = '';
  password = '';
  confirmPassword = '';
  name = '';
  error = signal<string | null>(null);
  loading = signal(false);

  onSubmit() {
    this.error.set(null);


    if (this.name.trim().length < 2) {
      this.error.set('REGISTER.NAME_TOO_SHORT');
      return;
    }

    if (this.password.length < 8) {
      this.error.set('REGISTER.PASSWORD_TOO_SHORT');
      return;
    }

    if (!/[0-9]/.test(this.password)) {
      this.error.set('REGISTER.PASSWORD_NEEDS_NUMBER');
      return;
    }

    if (this.password !== this.confirmPassword) {
      this.error.set('REGISTER.PASSWORD_MISMATCH');
      return;
    }

    this.loading.set(true);

    this.auth.register(this.email, this.password, this.name).subscribe({
      next: () => {
        this.auth.login(this.email, this.password).subscribe({
          next: () => {
            this.loading.set(false);
            this.router.navigate(['/profile']);
          },
          error: () => this.loading.set(false)
        });
      },
      error: (err) => {
        this.loading.set(false);
        this.error.set(err.error?.error || 'REGISTER.FAILED');
      }
    });
  }
}
