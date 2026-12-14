import { Component, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { OrderService, Order } from '../../core/services/order.service';

@Component({
  selector: 'app-order-confirmation',
  imports: [RouterLink, TranslatePipe],
  template: `
    <section class="order-confirmation">
      @if (loading()) {
        <p>{{ 'AUTH.LOADING' | translate }}</p>
      } @else if (order()) {
        <h1>✓ {{ 'ORDER.THANK_YOU' | translate }}</h1>
        <p class="order-number">{{ 'ORDER.ORDER_NUMBER' | translate }}: #{{ order()!.id }}</p>
        <p class="status">{{ 'ORDER.STATUS' | translate }}: <strong>{{ order()!.status }}</strong></p>
        <p class="total">{{ 'ORDER.TOTAL' | translate }}: <strong>{{ order()!.total }} kr</strong></p>

        <div class="items">
          @for (item of order()!.items; track item.id) {
            <div class="item">
              <strong>{{ item.title }}</strong>
              <span>{{ item.price }} kr</span>
            </div>
          }
        </div>

        <a routerLink="/paintings" class="btn">{{ 'ORDER.CONTINUE_SHOPPING' | translate }}</a>
      }
    </section>
  `,
  styles: [`
    .order-confirmation {
      max-width: 600px;
      margin: 3rem auto;
      text-align: center;

      h1 {
        color: #2a7;
        margin-bottom: 1rem;
      }

      .order-number {
        font-size: 1.2rem;
        margin-bottom: 0.5rem;
      }

      .status, .total {
        margin-bottom: 0.5rem;
      }

      .items {
        background: #fff;
        padding: 1.5rem;
        border-radius: 8px;
        margin: 2rem 0;
        text-align: left;
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);

        .item {
          display: flex;
          justify-content: space-between;
          padding: 0.5rem 0;
          border-bottom: 1px solid #eee;
        }
      }

      .btn {
        display: inline-block;
        padding: 0.9rem 1.5rem;
        background: #1a1a1a;
        color: #fff;
        text-decoration: none;
        border-radius: 4px;
      }
    }
  `]
})
export class OrderConfirmationComponent implements OnInit {
  private orderService = inject(OrderService);
  private route = inject(ActivatedRoute);

  order = signal<Order | null>(null);
  loading = signal(true);

  ngOnInit() {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.orderService.get(id).subscribe({
      next: (res) => {
        this.order.set(res.order);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }
}
