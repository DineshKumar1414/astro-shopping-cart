import { Product } from './product';

export type CartItemInput = {
  productId: string;
  name: string;
  price: number;
  quantity: number;
  stock: number;
};

export class CartItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
  stock: number;

  constructor({ productId, name, price, quantity, stock }: CartItemInput) {
    this.productId = productId;
    this.name = name;
    this.price = price;
    this.quantity = quantity;
    this.stock = stock;
  }

  get lineTotal(): number {
    return Number((this.price * this.quantity).toFixed(2));
  }
}

export class Cart {
  items: CartItem[];

  constructor(items: CartItem[] = []) {
    this.items = items.map(
      (item) =>
        new CartItem({
          productId: item.productId,
          name: item.name,
          price: item.price,
          quantity: item.quantity,
          stock: item.stock,
        }),
    );
  }

  addItem(product: Product, quantity: number): void {
    if (!Number.isInteger(quantity) || quantity <= 0) {
      throw new Error('Quantity must be a positive integer.');
    }

    const existing = this.items.find((item) => item.productId === product.id);
    const currentQuantity = existing?.quantity ?? 0;
    const nextQuantity = currentQuantity + quantity;

    if (nextQuantity > product.stock) {
      throw new Error(`Only ${product.stock} item(s) in stock for ${product.name}.`);
    }

    if (existing) {
      existing.quantity = nextQuantity;
      existing.stock = product.stock;
      return;
    }

    this.items.push(
      new CartItem({
        productId: product.id,
        name: product.name,
        price: product.price,
        quantity,
        stock: product.stock,
      }),
    );
  }

  updateQuantity(productId: string, quantity: number): void {
    const item = this.items.find((entry) => entry.productId === productId);

    if (!item) {
      throw new Error('Item not found in cart.');
    }

    if (!Number.isInteger(quantity) || quantity < 0) {
      throw new Error('Quantity must be a non-negative integer.');
    }

    if (quantity === 0) {
      this.removeItem(productId);
      return;
    }

    if (quantity > item.stock) {
      throw new Error(`Only ${item.stock} item(s) in stock for ${item.name}.`);
    }

    item.quantity = quantity;
  }

  removeItem(productId: string): void {
    this.items = this.items.filter((item) => item.productId !== productId);
  }

  clear(): void {
    this.items = [];
  }

  get subtotal(): number {
    return Number(this.items.reduce((sum, item) => sum + item.lineTotal, 0).toFixed(2));
  }

  get itemCount(): number {
    return this.items.reduce((count, item) => count + item.quantity, 0);
  }

  toJSON(): { items: CartItemInput[] } {
    return {
      items: this.items.map((item) => ({
        productId: item.productId,
        name: item.name,
        price: item.price,
        quantity: item.quantity,
        stock: item.stock,
      })),
    };
  }
}
