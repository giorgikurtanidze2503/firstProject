import { Component, computed, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Service, IProduct } from '../service';
import { map, switchMap, forkJoin } from 'rxjs';

export interface ICartProduct {
  quantity: number;
  pricePerQuantity: number;
  beforeDiscountPrice: number;
  productId: string;
  productDetails?: IProduct;
}

export interface ICartTotal {
  price: {
    current: number;
    beforeDiscount: number;
  };
  quantity: number;
  products: number;
}

export interface ICartResponse {
  total: ICartTotal;
  _id: string;
  userId: string;
  createdAt: string;
  products: ICartProduct[];
}

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './cart.html',
  styleUrl: './cart.scss',
})
export class Cart implements OnInit {
  quantity = signal<number>(1);
  cartData = signal<ICartResponse | null>(null);
  cartItemsWithDetails = signal<(ICartProduct & { productDetails: IProduct })[]>([]);

  constructor(private tools: Service) {}
  ramecard(){
    this.tools.getProductsFromCart(localStorage.getItem('access_token') || '').subscribe({
      next: (data) => {
        console.log('Cart data:', data.products);
        this.cartData.set(data);
        for (let el of data.products) {
          this.esProds.push(el.productId);
        }
        console.log(this.esProds);
        this.setRealProds();
      },
      error: (err) => console.error('Error fetching cart:', err)
    });
  }
  ngOnInit(): void {
    this.ramecard();
  }
  esProds: string[] = [];
  realProds= signal<IProduct[]>([]);
  setRealProds() {
    if (this.esProds.length === 0) return;

    const productRequests = this.esProds.map(id => this.tools.getProductByid(id));

    forkJoin(productRequests).subscribe({
      next: (products) => {
        this.realProds.set(products);
        console.log('Real products:', this.realProds());
        const cartProducts = this.cartData()?.products || [];
        const combined = cartProducts.map(cartProd => {
          const details = products.find(p => p._id === cartProd.productId);
          return { ...cartProd, productDetails: details! };
        });
        this.cartItemsWithDetails.set(combined);
      },
      error: (err) => console.error('Error fetching product details:', err)
    });
  }
  quantityChange(prodId: string, newQuantity: number) {
    const token = localStorage.getItem('access_token') || '';
    
    this.tools.addToCart(token, prodId, newQuantity).subscribe({
      next: () => {
        this.ramecard();
      },
      error: (err) => console.error('Error updating cart:', err)
    });
  }
  remcrd(prodid :string){
    const token = localStorage.getItem('access_token') || '';
    const productId = this.cartData()?.products[0].productId || '';
    this.tools.removeFromCart(token, productId).subscribe({
      next: () => {
        this.ramecard();
      },
      error: (err) => console.error('Error removing product from cart:', err)
    });
  }
  checkout(){
    this.tools.cartCheckOut().subscribe({
      next: () => {
        alert('Checkout successful!');
        window.location.reload();
      },
      error: (err) => console.error('Error during checkout:', err)
    });
  }
}
