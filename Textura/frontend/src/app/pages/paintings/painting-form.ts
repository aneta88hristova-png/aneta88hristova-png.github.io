import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';
import { Painting } from '../../core/services/painting.service';

@Component({
  selector: 'app-painting-form',
  imports: [FormsModule, TranslatePipe],
  templateUrl: './painting-form.html',
  styleUrl: './painting-form.scss'
})
export class PaintingFormComponent implements OnInit {
  @Input() painting: Painting | null = null;
  @Input() submitLabel = 'PAINTINGS.SAVE';
  @Input() loading = false;
  @Output() submitForm = new EventEmitter<FormData>();

  title = '';
  description = '';
  price: number | null = null;
  size = '';
  selectedFile: File | null = null;
  filePreview: string | null = null;
  error: string | null = null;

  ngOnInit() {
    if (this.painting) {
      this.title = this.painting.title;
      this.description = this.painting.description || '';
      this.price = this.painting.price;
      this.size = this.painting.size || '';
    }
  }

  onFileSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;

    if (file.size > 10 * 1024 * 1024) {
      this.error = 'PAINTINGS.FILE_TOO_LARGE';
      return;
    }
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      this.error = 'PAINTINGS.INVALID_FILE';
      return;
    }

    this.error = null;
    this.selectedFile = file;

    const reader = new FileReader();
    reader.onload = (e) => (this.filePreview = e.target?.result as string);
    reader.readAsDataURL(file);
  }

  onSubmit() {
    this.error = null;

    if (!this.title || this.title.trim().length < 1) {
      this.error = 'PAINTINGS.TITLE_REQUIRED';
      return;
    }
    if (!this.price || this.price <= 0) {
      this.error = 'PAINTINGS.PRICE_REQUIRED';
      return;
    }
    if (!this.painting && !this.selectedFile) {
      this.error = 'PAINTINGS.IMAGE_REQUIRED';
      return;
    }

    const formData = new FormData();
    formData.append('title', this.title);
    if (this.description) formData.append('description', this.description);
    formData.append('price', String(this.price));
    if (this.size) formData.append('size', this.size);
    if (this.selectedFile) formData.append('image', this.selectedFile);

    this.submitForm.emit(formData);
  }
}
