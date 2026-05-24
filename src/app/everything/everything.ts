import { Component, computed, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Service, IProduct, IProductResponse } from '../service';
import { Observable, map } from 'rxjs';
import { products } from '../all-products';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-everything',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './everything.html',
  styleUrls: ['./everything.scss'],
})
export class everything implements OnInit {
  constructor(private tools: Service) {}
  ngOnInit() {
    this.loadProducts();
    this.tools.getBrands().subscribe((brands: string[]) => this.brands = brands);
  }
  isFilterMenuOpen = false;
  minPrice = 0;
  maxPrice = 0;
  isBrandsListOpen = false;
  brands: string[] = [];
  selectedBrand: string = '';
  isSortMenuOpen: boolean = false;
  products = signal<IProduct[]>([]);
  originalProducts = signal<IProduct[]>([]);
  pages: number[] = [];
  Page = signal(1);
  size = signal(4);
  total = signal(1);

  maxPage = computed(() => Math.ceil(this.total() / this.size()));
  loop() {
    const lupi = [];
    for (let i = 1; i <= this.maxPage(); i++) {
      lupi.push(i);
    }
    return lupi;
  }
  changePage(page: number) {
    this.Page.set(page);
    this.loadProducts();
  }
  toggleFilterMenu() {
    this.isFilterMenuOpen = !this.isFilterMenuOpen;
    if (this.isFilterMenuOpen) this.isSortMenuOpen = false;
  }
  closeAllMenus() {
    this.isFilterMenuOpen = false;
    this.isSortMenuOpen = false;
  }
  applyPriceFilter() {
    const filtered = this.originalProducts().filter((product) => {
      const price = product.price.current;
      
      if (this.minPrice > 0 && this.maxPrice > 0) {
        return price >= this.minPrice && price <= this.maxPrice;
      } else if (this.minPrice > 0) {
        return price >= this.minPrice;
      } else if (this.maxPrice > 0) {
        return price <= this.maxPrice;
      } else {
        return true;
      }
    });

    this.products.set(filtered);
    this.isFilterMenuOpen = false;
  }
  toggleBrandsList() {
    this.isBrandsListOpen = !this.isBrandsListOpen;
  }
  selectBrand(brand: string) {
    this.selectedBrand = brand;
    this.size.set(50)
    this.tools.getProductsByBrand(brand).subscribe((el: IProductResponse) => {
      this.products.set(el.products);
      this.originalProducts.set(el.products);
      this.total.set(el.total);
    });
    this.isFilterMenuOpen = false;
  }
  // switcher(page:number){
  //   if(this.selectedBrand != ""){
  //     return this.selectBrand(this.selectedBrand)
  //   }else{
  //     this.changePage(page)
  //   }
  // }
  resetFilters() {
    this.minPrice = 0;
    this.maxPrice = 0;
    this.selectedBrand = '';
    this.loadProducts();
    this.isFilterMenuOpen = false;
  }
  toggleSortMenu() {
    this.isSortMenuOpen = !this.isSortMenuOpen;
  }
  sortProducts(opt: string) {
    const currentProducts = [...this.products()];
    if (opt === 'price-asc') {
      currentProducts.sort((a, b) => a.price.current - b.price.current);
    } else if (opt === 'price-desc') {
      currentProducts.sort((a, b) => b.price.current - a.price.current);
    } else if (opt === 'rating-desc') {
      currentProducts.sort((a, b) => b.rating - a.rating);
    }
    this.products.set(currentProducts);
    this.isSortMenuOpen = false;
  }

  loadProducts() {
    this.tools.getAllProducts(this.Page(), this.size()).subscribe((el: IProductResponse) => {
      this.products.set(el.products);
      this.originalProducts.set(el.products);
      console.log(el.total);
      this.total.set(el.total);
    });
  }
}
