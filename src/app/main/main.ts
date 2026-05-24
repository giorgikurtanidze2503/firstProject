import { Component, ElementRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Service, IProduct } from '../service';
import { OnInit } from '@angular/core';
import { map, Observable } from 'rxjs';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-main',
  standalone: true,
  imports: [CommonModule , RouterLink ],
  templateUrl: './main.html',
  styleUrl: './main.scss',
})
export class Main implements OnInit {
  @ViewChild('carousel') carousel!: ElementRef<HTMLDivElement>;

  categories = [
    { name: 'Phones', image: 'https://images.unsplash.com/photo-1616348436168-de43ad0db179?q=80&w=400&auto=format&fit=crop' },
    { name: 'PCS', image: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?q=80&w=400&auto=format&fit=crop' }
  ];

  prods$!: Observable<IProduct[]>;
  count = 0;

  constructor(private tools: Service) {}

  ngOnInit() {
    this.prods$ = this.tools.getAllProducts(1, 10).pipe(
      map(data => data.products)
    );
  }

  scrollCarousel(direction: number) {
    const container = this.carousel.nativeElement;
    const scrollAmount = 320;
    container.scrollBy({
      left: direction * scrollAmount,
      behavior: 'smooth'
    });
  }
}
