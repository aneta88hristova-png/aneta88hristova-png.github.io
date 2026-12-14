import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface ContactMessage {
  name: string;
  email: string;
  subject: string;
  message: string;
}

export interface Subscriber {
  email: string;
  name?: string;
}

@Injectable({ providedIn: 'root' })
export class ContactService {
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:3003/api';

  sendMessage(data: ContactMessage): Observable<{ message: any }> {
    return this.http.post<{ message: any }>(`${this.apiUrl}/contact`, data);
  }

  subscribe(data: Subscriber): Observable<{ subscriber?: any; message?: string }> {
    return this.http.post<{ subscriber?: any; message?: string }>(`${this.apiUrl}/subscribe`, data);
  }
}
