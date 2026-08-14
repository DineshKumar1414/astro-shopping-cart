import type { CartRepository } from '../../domain/cart/CartRepository';

export class RemoveFromCart {
  constructor(private readonly cartRepository: CartRepository) {}

  async execute(cartId: string, productId: string) {
    const cart = await this.cartRepository.findById(cartId);
    if (!cart) throw new Error('Cart not found.');

    cart.removeItem(productId);
    return this.cartRepository.save(cart);
  }
}
