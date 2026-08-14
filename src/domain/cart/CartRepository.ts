import type { Cart } from './Cart';

export interface CartRepository {
  findById(id: string): Promise<Cart | null> | Cart | null;
  save(cart: Cart): Promise<Cart> | Cart;
  delete(id: string): Promise<void> | void;
}
