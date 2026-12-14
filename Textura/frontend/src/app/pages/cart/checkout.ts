import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { CartService } from '../../core/services/cart.service';
import { OrderService } from '../../core/services/order.service';
import { PaintingService } from '../../core/services/painting.service';

@Component({
  selector: 'app-checkout',
  imports: [RouterLink, TranslatePipe],
  templateUrl: './checkout.html',
  styleUrl: './checkout.scss'
})
export class CheckoutComponent {
  cart = inject(CartService);
  private orderService = inject(OrderService);
  private paintingService = inject(PaintingService);
  private router = inject(Router);

  loading = signal(false);
  error = signal<string | null>(null);

  getImageUrl(filename: string): string {
    return this.paintingService.getImageUrl(filename, 'thumb');
  }

  placeOrder() {
    this.error.set(null);
    this.loading.set(true);

    const ids = this.cart.items().map((p) => p.id);

    this.orderService.create(ids).subscribe({
      next: (res) => {
        this.orderService.pay(res.order.id).subscribe({
          next: () => {
            this.cart.clear();
            this.loading.set(false);
            this.router.navigate(['/order', res.order.id]);
          },
          error: (err: any) => {
            this.loading.set(false);
            this.error.set(err.error?.error || 'CHECKOUT.PAYMENT_FAILED');
          }
        });
      },
      error: (err: any) => {
        this.loading.set(false);
        this.error.set(err.error?.error || 'CHECKOUT.ORDER_FAILED');
      }
    });
  }
}
