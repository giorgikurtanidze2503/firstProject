import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { catchError, Observable, of } from 'rxjs';
import { User } from './user';

export interface IPrice {
  current: number;
  currency: string;
  beforeDiscount: number;
  discountPercentage: number;
}

export interface ICategory {
  id: string;
  name: string;
  image: string;
}

export interface IRating {
  userId: string;
  value: number;
  createdAt: string;
}

export interface IProduct {
  _id: string;
  price: IPrice;
  category: ICategory;
  title: string;
  description: string;
  issueDate: string;
  thumbnail: string;
  stock: number;
  rating: number;
  brand: string;
  warranty: number;
  images: string[];
  ratings?: IRating[];
}

export interface IProductResponse {
  total: number;
  limit: number;
  page: number;
  skip: number;
  products: IProduct[];
}

@Injectable({
  providedIn: 'root',
})
export class Service {
  constructor(private http: HttpClient) {}

  getAllProducts(pageIndex: number = 1, pageSize: number = 4): Observable<IProductResponse> {
    return this.http
      .get<IProductResponse>(
        `https://api.everrest.educata.dev/shop/products/all?page_index=${pageIndex}&page_size=${pageSize}`,
      )
      .pipe(
        catchError((err) => {
          console.log(err);
          return of({ products: [], total: 0, limit: 0, page: 0, skip: 0 } as IProductResponse);
        }),
      );
  }

  getAllPhones(pageIndex: number = 1, pageSize: number = 4): Observable<IProductResponse> {
    return this.http
      .get<IProductResponse>(
        `https://api.everrest.educata.dev/shop/products/category/2?page_index=${pageIndex}&page_size=${pageSize}`,
      )
      .pipe(
        catchError((err) => {
          console.log(err);
          return of({ products: [], total: 0, limit: 0, page: 0, skip: 0 } as IProductResponse);
        }),
      );
  }

  getBrands(): Observable<string[]> {
    return this.http.get<string[]>('https://api.everrest.educata.dev/shop/products/brands').pipe(
      catchError((err) => {
        console.log(err);
        return of([]);
      }),
    );
  }

  getProductsByBrand(
    brand: string,
    pageIndex: number = 1,
    pageSize: number = 50,
  ): Observable<IProductResponse> {
    return this.http
      .get<IProductResponse>(
        `https://api.everrest.educata.dev/shop/products/brand/${brand}?page_index=${pageIndex}&page_size=${pageSize}`,
      )
      .pipe(
        catchError((err) => {
          console.log(err);
          return of({ products: [], total: 0, limit: 0, page: 0, skip: 0 } as IProductResponse);
        }),
      );
  }

  getAllPCS(pageIndex: number = 1, pageSize: number = 4) {
    return this.http
      .get<IProductResponse>(
        `https://api.everrest.educata.dev/shop/products/category/1?page_index=${pageIndex}&page_size=${pageSize}`,
      )
      .pipe(
        catchError((err) => {
          console.log(err);
          return of({ products: [], total: 0, limit: 0, page: 0, skip: 0 } as IProductResponse);
        }),
      );
  }

  getSearched(keywords: string = '', pageIndex: number = 1, pageSize: number = 4) {
    return this.http
      .get<IProductResponse>(
        `https://api.everrest.educata.dev/shop/products/search?page_index=${pageIndex}&page_size=${pageSize}&keywords=${keywords}`,
      )
      .pipe(
        catchError((err) => {
          console.log(err);
          return of({ products: [], total: 0, limit: 0, page: 0, skip: 0 } as IProductResponse);
        }),
      );
  }

  getProductByid(id: string): Observable<IProduct> {
    return this.http.get<IProduct>(`https://api.everrest.educata.dev/shop/products/id/${id}`);
  }

  signin(email: string, password: string): Observable<any> {
    const body = { email, password };
    return this.http.post('https://api.everrest.educata.dev/auth/sign_in', body);
  }

  signUp(
    firstName: string,
    lastName: string,
    age: number,
    email: string,
    password: string,
    address: string,
    phone: string,
    zipcode: string,
    avatar: string,
    gender: 'MALE' | 'FEMALE',
  ): Observable<any> {
    const body = {
      firstName,
      lastName,
      age,
      email,
      password,
      address,
      phone,
      zipcode,
      avatar,
      gender,
    };
    return this.http.post('https://api.everrest.educata.dev/auth/sign_up', body);
  }
  getSelf(token: string): Observable<User> {
    return this.http.get<User>('https://api.everrest.educata.dev/auth', {
      headers: { Authorization: `Bearer ${token}` },
    });
  }
  getProductsFromCart(token: string): Observable<any> {
    return this.http.get<any>('https://api.everrest.educata.dev/shop/cart', {
      headers: { Authorization: `Bearer ${token}` },
    });
  }
  createCart(token: string, productId: string) {
    const body = {
      id: productId,
      quantity: 1,
    };
    return this.http.post('https://api.everrest.educata.dev/shop/cart/product', body, {
      headers: { Authorization: `Bearer ${token}` },
    });
  }
  addToCart(token: string, productId: string, quantity: number = 1) {
    const body = {
      id: productId,
      quantity: quantity,
    };
    return this.http.patch('https://api.everrest.educata.dev/shop/cart/product', body, {
      headers: { Authorization: `Bearer ${token}` },
    });
  }
  removeFromCart(token: string, productId: string) {
    const body = {
      id: productId,
    };
    return this.http.delete(`https://api.everrest.educata.dev/shop/cart/product`, {
      body,
      headers: { Authorization: `Bearer ${token}` },
    });
  }
  cartCheckOut() {
    const tokena = localStorage.getItem('access_token') || '';
    return this.http.post(
      'https://api.everrest.educata.dev/shop/cart/checkout',
      {},
      {
        headers: { Authorization: `Bearer ${tokena}` },
      },
    );
  }
  deleteAccount() {
    const token = localStorage.getItem('access_token') || '';
    return this.http.delete('https://api.everrest.educata.dev/auth/delete', {
      headers: { Authorization: `Bearer ${token}` },
    });
  }
  changePassword(oldPassword: string, newPassword: string) {
    const token = localStorage.getItem('access_token') || '';
    const body = {
      oldPassword,
      newPassword,
    };
    return this.http.patch('https://api.everrest.educata.dev/auth/change_password', body, {
      headers: { Authorization: `Bearer ${token}` },
    });
  }
  recovery(email: string) {
    const body = {
      email: email,
    };
    return this.http.post('https://api.everrest.educata.dev/auth/recovery', body);
  }
  starrate(productId: string, rating: number) {
    const token = localStorage.getItem('access_token') || '';
    const body = {
      productId: productId,
      rate: rating,
    };
    return this.http.post('https://api.everrest.educata.dev/shop/products/rate', body, {
      headers: { Authorization: `Bearer ${token}` },
    });
  }
}
