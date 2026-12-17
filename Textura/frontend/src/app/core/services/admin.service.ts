import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface AdminUser {
  id: number;
  email: string;
  name: string;
  role: string;
  created_at: string;
}

export interface AdminMessage {
  id: number;
  name: string;
  email: string;
  subject: string;
  message: string;
  read: boolean;
  created_at: string;
}

export interface AdminSubscriber {
  id: number;
  email: string;
  name?: string;
  subscribed_at: string;
  active: boolean;
}

export interface AdminOrder {
  id: number;
  user_id: number;
  total: number;
  status: string;
  payment_reference?: string;
  created_at: string;
  updated_at: string;
  items: any[];
}

@Injectable({ providedIn: 'root' })
export class AdminService {
  private http = inject(HttpClient);
  private apiUrl = '/api/admin';

  listUsers(): Observable<{ users: AdminUser[] }> {
    return this.http.get<{ users: AdminUser[] }>(`${this.apiUrl}/users`);
  }

  updateUserRole(id: number, role: string): Observable<{ user: AdminUser }> {
    return this.http.patch<{ user: AdminUser }>(`${this.apiUrl}/users/${id}/role`, { role });
  }

  listMessages(): Observable<{ messages: AdminMessage[] }> {
    return this.http.get<{ messages: AdminMessage[] }>(`${this.apiUrl}/messages`);
  }

  markMessageRead(id: number): Observable<{ message: AdminMessage }> {
    return this.http.patch<{ message: AdminMessage }>(`${this.apiUrl}/messages/${id}/read`, {});
  }

  deleteMessage(id: number): Observable<{ success: boolean }> {
    return this.http.delete<{ success: boolean }>(`${this.apiUrl}/messages/${id}`);
  }

  listSubscribers(): Observable<{ subscribers: AdminSubscriber[] }> {
    return this.http.get<{ subscribers: AdminSubscriber[] }>(`${this.apiUrl}/subscribers`);
  }

  listOrders(): Observable<{ orders: AdminOrder[] }> {
    return this.http.get<{ orders: AdminOrder[] }>(`${this.apiUrl}/orders`);
  }
}
