import { Component, inject } from '@angular/core';
import { TranslateService, TranslatePipe } from '@ngx-translate/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-header',
  imports: [TranslatePipe, RouterLink],
  templateUrl: './header.html',
  styleUrl: './header.scss'
})
export class HeaderComponent {
  private translate = inject(TranslateService);

  get currentLang(): string {
    return this.translate.currentLang() ?? 'sv';
  }

  switchLanguage(lang: string) {
    this.translate.use(lang);
  }
}
