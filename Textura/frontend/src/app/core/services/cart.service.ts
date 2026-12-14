import { Injectable, signal, computed } from '@angular/core';
import { Painting } from './painting.service';

@Injectable({ providedIn: 'root' })
export class CartService {
  private readonly CART_KEY = 'textura_cart';

  items = signal<Painting[]>(this.loadFromStorage());
  count = computed(() => this.items().length);
  total = computed(() => this.items().reduce((sum, p) => sum + Number(p.price), 0));

  private loadFromStorage(): Painting[] {
    const raw = localStorage.getItem(this.CART_KEY);
    return raw ? JSON.parse(raw) : [];
  }

  private saveToStorage(items: Painting[]) {
    localStorage.setItem(this.CART_KEY, JSON.stringify(items));
  }

  add(painting: Painting) {
    const current = this.items();
    if (current.some((p) => p.id === painting.id)) return;
    const updated = [...current, painting];
    this.items.set(updated);
    this.saveToStorage(updated);
  }

  remove(paintingId: number) {
    const updated = this.items().filter((p) => p.id !== paintingId);
    this.items.set(updated);
    this.saveToStorage(updated);
  }

  clear() {
    this.items.set([]);
    localStorage.removeItem(this.CART_KEY);
  }

  has(paintingId: number): boolean {
    return this.items().some((p) => p.id === paintingId);
  }
}
