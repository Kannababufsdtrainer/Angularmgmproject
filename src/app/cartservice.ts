import { Injectable, Inject, PLATFORM_ID } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { isPlatformBrowser } from '@angular/common';
import { CartItem } from './cartitem';
import { Image } from './imageservice';

@Injectable({
  providedIn: 'root',
})
export class Cartservice {

  private cartItems: CartItem[] = [];
  private isBrowser: boolean;

  // Cart count observable
  private cartCountSubject = new BehaviorSubject<number>(0);
  cartCount$ = this.cartCountSubject.asObservable();

  constructor(@Inject(PLATFORM_ID) private platformId: Object) {
    this.isBrowser = isPlatformBrowser(this.platformId);

    if (this.isBrowser) {
      const savedCart = localStorage.getItem('cart');
      this.cartItems = savedCart ? JSON.parse(savedCart) : [];
    }

    // Emit initial count
    this.updateCartCount();
  }

  // ----------------------------
  // Add Item
  // ----------------------------
  addToCart(image: Image): void {
    const existing = this.cartItems.find(item => item.image.id === image.id);

    if (existing) {
      existing.quantity += 1;
    } else {
      this.cartItems.push({ image, quantity: 1 });
    }

    this.saveCart();
    this.updateCartCount();
  }

  // ----------------------------
  // Increase Quantity
  // ----------------------------
  increaseQuantity(id: number): void {
    const item = this.cartItems.find(i => i.image.id === id);
    if (item) {
      item.quantity++;
      this.saveCart();
      this.updateCartCount();
    }
  }

  // ----------------------------
  // Decrease Quantity
  // ----------------------------
  decreaseQuantity(id: number): void {
    const item = this.cartItems.find(i => i.image.id === id);

    if (item) {
      item.quantity--;

      if (item.quantity <= 0) {
        this.removeFromCart(id);
      } else {
        this.saveCart();
        this.updateCartCount();
      }
    }
  }

  // ----------------------------
  // Remove Item
  // ----------------------------
  removeFromCart(id: number): void {
    this.cartItems = this.cartItems.filter(item => item.image.id !== id);
    this.saveCart();
    this.updateCartCount();
  }

  // ----------------------------
  // Get Cart Items
  // ----------------------------
  getCartItems(): CartItem[] {
    return [...this.cartItems]; // return copy (best practice)
  }

  // ----------------------------
  // Get Total Price
  // ----------------------------
  getTotalPrice(): number {
    return this.cartItems.reduce(
      (sum, item) => sum + (item.image.price * item.quantity),
      0
    );
  }

  // ----------------------------
  // Save Cart (SSR Safe)
  // ----------------------------
  private saveCart(): void {
    if (this.isBrowser) {
      localStorage.setItem('cart', JSON.stringify(this.cartItems));
    }
  }

  // ----------------------------
  // Update Cart Count
  // ----------------------------
  private updateCartCount(): void {
    const total = this.cartItems.reduce(
      (sum, item) => sum + item.quantity,
      0
    );

    this.cartCountSubject.next(total);
  }
}