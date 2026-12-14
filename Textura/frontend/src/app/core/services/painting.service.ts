import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Painting {
  id: number;
  title: string;
  description?: string;
  price: number;
  size?: string;
  image_filename: string;
  user_id: number;
  created_at: string;
  updated_at: string;
  sold?: boolean;
  sold_at?: string;
}

@Injectable({ providedIn: 'root' })
export class PaintingService {
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:3002/api/paintings';
  private uploadsUrl = 'http://localhost:3002/uploads';

  list(): Observable<{ paintings: Painting[] }> {
    return this.http.get<{ paintings: Painting[] }>(this.apiUrl);
  }

  get(id: number): Observable<{ painting: Painting }> {
    return this.http.get<{ painting: Painting }>(`${this.apiUrl}/${id}`);
  }

  create(formData: FormData): Observable<{ painting: Painting }> {
    return this.http.post<{ painting: Painting }>(this.apiUrl, formData);
  }

  update(id: number, data: Partial<Painting>): Observable<{ painting: Painting }> {
    return this.http.put<{ painting: Painting }>(`${this.apiUrl}/${id}`, data);
  }

  updateWithFormData(id: number, formData: FormData): Observable<{ painting: Painting }> {
    return this.http.put<{ painting: Painting }>(`${this.apiUrl}/${id}`, formData);
  }

  delete(id: number): Observable<{ success: boolean }> {
    return this.http.delete<{ success: boolean }>(`${this.apiUrl}/${id}`);
  }

  getImageUrl(filename: string, size: 'original' | 'large' | 'thumb' = 'large', ext = 'jpg'): string {
    return `${this.uploadsUrl}/${filename}-${size}.${ext}`;
  }

  listAvailable(): Observable<{ paintings: Painting[] }> {
  return this.http.get<{ paintings: Painting[] }>(this.apiUrl);
}
}
