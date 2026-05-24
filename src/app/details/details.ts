import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, ParamMap, RouterLink } from '@angular/router';
import { Service, IProduct } from '../service';
import { User } from '../user';

@Component({
  selector: 'app-details',
  standalone: true,
  imports: [RouterLink, CommonModule],
  templateUrl: './details.html',
  styleUrl: './details.scss',
})
export class Details implements OnInit {
  constructor(
    private route: ActivatedRoute,
    private tools: Service,
  ) {}
  prodid = '';
  isCartCreated = signal<boolean>(false);
  product = signal<IProduct | null>(null);
  selectedImage = signal<string>('');
  user = signal<User | null>(null);
  userRating = signal<number>(0);
  hoverRating = signal<number>(0);
  total: number = 0;
  size = 4;
  maxpage: number = 0;
  gettotal() {
    for (let rame of this.product()?.ratings || []) {
      this.total++;
    }
    this.maxpage = Math.ceil(this.total / this.size);
  }

  ngOnInit() {
    this.route.paramMap.subscribe((params: ParamMap) => {
      const id = params.get('id');
      if (id) {
        this.loadProduct(id);
        this.prodid = id;
      }
    });

    this.gettotal();
  }

  loadProduct(id: string) {
    this.tools.getProductByid(id).subscribe((product: IProduct) => {
      this.product.set(product);
      this.selectedImage.set(product.thumbnail);
    });
  }

  changeImage(img: string) {
    this.selectedImage.set(img);
  }

  setRating(rating: number) {
    this.userRating.set(rating);
  }

  setHoverRating(rating: number) {
    this.hoverRating.set(rating);
  }

  submitRating() {
    if (this.userRating() > 0) {
      console.log('Rating submitted:', this.userRating());
      this.tools.starrate(this.prodid || '', this.userRating()).subscribe({
        next: () => {
          alert(`Thank you! You rated this product ${this.userRating()} out of 5 stars.`);
          console.log('Rating submitted successfully');
          window.location.reload();
        },
        error: (err) => {
          console.error('Failed to submit rating:', err);
          alert('Unable to submit rating. Please try again later.');
          console.log(this.prodid);
        },
      });
    }
  }

  handleAddToCart() {
    const token = localStorage.getItem('access_token');
    const productId = this.product()?._id;

    if (!token) {
      alert('Please log in to add items to your cart.');
      return;
    }

    if (!productId) {
      alert('Product not available.');
      return;
    }

    this.tools.getSelf(token).subscribe({
      next: (user) => {
        this.user.set(user);
        if (!user.cartID || user.cartID.trim() === '') {
          this.tools.createCart(token, productId).subscribe({
            next: () => {
              alert('Cart created and product added.');
              console.log('Cart created successfully for user:', user._id);
            },
            error: (err) => {
              console.error('Create cart failed:', err);
              alert('Unable to create cart. Please try again.');
            },
          });
        } else {
          this.tools.addToCart(token, productId).subscribe({
            next: () => {
              alert('Product added to cart.');
            },
            error: (err) => {
              console.error('Add to cart failed:', err);
              alert('Unable to add product to cart. Please try again.');
            },
          });
        }
      },
      error: (err) => {
        console.error('Failed to fetch user data:', err);
        alert('Unable to check cart status. Please log in again.');
      },
    });
  }
}
