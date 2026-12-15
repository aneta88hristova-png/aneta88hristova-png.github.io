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
        <p class="eyebrow">{{ 'ORDER.CONFIRMED' | translate }}</p>
        <h1>{{ 'ORDER.THANK_YOU' | translate }}</h1>

        <div class="order-details">
          <p class="order-number">{{ 'ORDER.ORDER_NUMBER' | translate }}: <strong>#{{ order()!.id }}</strong></p>
          <p class="status">{{ 'ORDER.STATUS' | translate }}: <strong>{{ order()!.status }}</strong></p>
        </div>

        <div class="items">
          @for (item of order()!.items; track item.id) {
            <div class="item">
              <span class="item-title">{{ item.title }}</span>
              <span class="item-price">{{ item.price }} kr</span>
            </div>
          }
          <div class="total-row">
            <span>{{ 'ORDER.TOTAL' | translate }}</span>
            <strong>{{ order()!.total }} kr</strong>
          </div>
        </div>

        <a routerLink="/paintings" class="btn">{{ 'ORDER.CONTINUE_SHOPPING' | translate }}</a>
      }
    </section>
  `,
  styles: [`
    .order-confirmation {
      max-width: 600px;
      margin: 4rem auto;
      text-align: center;

      .eyebrow {
        font-family: var(--font-sans);
        font-size: 0.75rem;
        letter-spacing: 0.3em;
        text-transform: uppercase;
        color: var(--taupe);
        margin-bottom: 1rem;
      }

      h1 {
        font-family: var(--font-serif);
        font-size: clamp(2rem, 4vw, 2.75rem);
        font-weight: 400;
        letter-spacing: 0.03em;
        margin-bottom: 2rem;
        line-height: 1.2;
      }

      .order-details {
        margin-bottom: 2rem;

        p {
          font-family: var(--font-sans);
          font-size: 0.85rem;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          color: var(--taupe);
          margin: 0.5rem 0;

          strong {
            color: var(--espresso);
            font-weight: 600;
            margin-left: 0.5rem;
          }
        }
      }

      .items {
        background: var(--off-white);
        padding: 2rem;
        border: 1px solid var(--sand);
        margin: 2rem 0;
        text-align: left;

        .item {
          display: flex;
          justify-content: space-between;
          padding: 0.75rem 0;
          border-bottom: 1px solid var(--sand);

          .item-title {
            font-family: var(--font-serif);
            font-size: 1.15rem;
            color: var(--espresso);
          }

          .item-price {
            font-family: var(--font-sans);
            font-size: 0.9rem;
            color: var(--taupe);
            letter-spacing: 0.05em;
          }
        }

        .total-row {
          display: flex;
          justify-content: space-between;
          padding-top: 1rem;
          margin-top: 0.5rem;
          border-top: 2px solid var(--espresso);

          span {
            font-family: var(--font-sans);
            font-size: 0.85rem;
            letter-spacing: 0.15em;
            text-transform: uppercase;
            color: var(--taupe);
          }

          strong {
            font-family: var(--font-serif);
            font-size: 1.4rem;
            font-weight: 500;
            color: var(--espresso);
          }
        }
      }

      .btn {
        display: inline-block;
        padding: 1rem 2.5rem;
        background: transparent;
        color: var(--espresso);
        border: 1px solid var(--espresso);
        text-decoration: none;
        font-family: var(--font-sans);
        font-size: 0.85rem;
        font-weight: 500;
        letter-spacing: 0.15em;
        text-transform: uppercase;
        transition: all 0.3s ease;

        &:hover {
          background: var(--espresso);
          color: var(--cream);
        }
      }
    }

    @media (max-width: 640px) {
      .order-confirmation {
        margin: 2rem 1rem;

        .items {
          padding: 1.5rem;
        }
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
