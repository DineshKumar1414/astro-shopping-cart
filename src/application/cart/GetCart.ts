import type { CartRepository } from '../../domain/cart/CartRepository';

export class GetCart {
  constructor(private readonly cartRepository: CartRepository) {}

  async execute(cartId: string) {
    const cart = await this.cartRepository.findById(cartId);
    if (!cart) {
      return { id: cartId, items: [], total: 0, itemCount: 0 };
    }

    return {
      id: cart.id,
      items: cart.items.map((item) => ({
        productId: item.productId,
        productName: item.productName,
        unitPrice: item.unitPrice,
        quantity: item.quantity,
        total: item.total,
      })),
      total: cart.total,
      itemCount: cart.itemCount,
    };
  }
}
