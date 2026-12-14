import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { CartService } from '../../core/services/cart.service';
import { PaintingService } from '../../core/services/painting.service';

@Component({
  selector: 'app-cart',
  imports: [RouterLink, TranslatePipe],
  templateUrl: './cart.html',
  styleUrl: './cart.scss'
})
export class CartComponent {
  cart = inject(CartService);
  private paintingService = inject(PaintingService);

  getImageUrl(filename: string): string {
    return this.paintingService.getImageUrl(filename, 'thumb');
  }

  remove(paintingId: number) {
    this.cart.remove(paintingId);
  }
}
