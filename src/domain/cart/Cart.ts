import { CartItem } from './CartItem';
import { CartErrors } from './CartErrors';

export class Cart {
  readonly id: string;
  items: CartItem[];

  constructor({ id, items = [] }: { id: string; items?: CartItem[] }) {
    this.id = id;
    this.items = items;
  }

  addItem(item: CartItem): void {
    const existing = this.items.find((entry) => entry.productId === item.productId);
    if (existing) {
      existing.quantity += item.quantity;
      return;
    }

    this.items.push(item);
  }

  removeItem(productId: string): void {
    const found = this.items.some((item) => item.productId === productId);
    if (!found) throw new Error('Item not found in cart.');
    this.items = this.items.filter((item) => item.productId !== productId);
  }

  updateQuantity(productId: string, quantity: number, availableStock: number): void {
    const item = this.items.find((entry) => entry.productId === productId);
    if (!item) throw new Error('Item not found in cart.');
    if (quantity <= 0) throw new Error('Quantity must be greater than 0.');
    if (quantity > availableStock) throw new Error(`Only ${availableStock} units are available.`);
    item.quantity = quantity;
  }

  clear(): void {
    this.items = [];
  }

  get total(): number {
    return Number(this.items.reduce((sum, item) => sum + item.total, 0).toFixed(2));
  }

  get itemCount(): number {
    return this.items.reduce((count, item) => count + item.quantity, 0);
  }
}
