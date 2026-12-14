import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface OrderItem {
  id: number;
  order_id: number;
  painting_id: number;
  title: string;
  price: number;
  image_filename: string;
}

export interface Order {
  id: number;
  user_id: number;
  total: number;
  status: string;
  payment_reference?: string;
  created_at: string;
  updated_at: string;
  items: OrderItem[];
}

@Injectable({ providedIn: 'root' })
export class OrderService {
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:3004/api/orders';

  list(): Observable<{ orders: Order[] }> {
    return this.http.get<{ orders: Order[] }>(this.apiUrl);
  }

  get(id: number): Observable<{ order: Order }> {
    return this.http.get<{ order: Order }>(`${this.apiUrl}/${id}`);
  }

  create(paintingIds: number[]): Observable<{ order: Order }> {
    return this.http.post<{ order: Order }>(this.apiUrl, { painting_ids: paintingIds });
  }

  pay(orderId: number): Observable<{ order: Order; message: string }> {
    return this.http.post<{ order: Order; message: string }>(`${this.apiUrl}/${orderId}/pay`, {});
  }
}
