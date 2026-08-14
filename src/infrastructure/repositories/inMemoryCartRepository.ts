import type { CartRepository } from '../../domain/cart/CartRepository';
import { Cart } from '../../domain/cart/Cart';
import { CartItem } from '../../domain/cart/CartItem';

function normalizeCartItem(item: any): CartItem {
  return new CartItem({
    productId: item.productId,
    productName: item.productName ?? item.name ?? 'Unknown product',
    unitPrice: item.unitPrice ?? item.price ?? 0,
    quantity: item.quantity ?? 0,
  });
}

function normalizeCart(cart: Cart | null | undefined, fallbackId = 'cart'): Cart {
  if (!cart) return new Cart({ id: fallbackId, items: [] });

  return new Cart({
    id: cart.id ?? fallbackId,
    items: cart.items.map(normalizeCartItem),
  });
}

export class InMemoryCartRepository implements CartRepository {
  private carts = new Map<string, Cart>();

  getById(id: string): Cart | null {
    const cart = this.carts.get(id);
    if (!cart) return null;

    return normalizeCart(cart, id);
  }

  findById(id: string): Cart | null {
    return this.getById(id);
  }

  save(cartIdOrCart: string | Cart, cart?: Cart): Cart {
    const nextCart = typeof cartIdOrCart === 'string' ? (cart as Cart) : (cartIdOrCart as Cart);
    const next = normalizeCart(nextCart, typeof cartIdOrCart === 'string' ? cartIdOrCart : nextCart.id ?? 'cart');

    this.carts.set(next.id, next);
    return next;
  }

  delete(id: string): void {
    this.carts.delete(id);
  }
}
