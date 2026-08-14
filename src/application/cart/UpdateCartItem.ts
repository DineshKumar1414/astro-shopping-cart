import type { CartRepository } from '../../domain/cart/CartRepository';
import { CartErrors } from '../../domain/cart/CartErrors';
import type { ProductRepository } from '../../domain/product/ProductRepository';

export class UpdateCartItem {
  constructor(
    private readonly cartRepository: CartRepository,
    private readonly productRepository?: ProductRepository,
  ) {}

  async execute(cartId: string, productId: string, quantity: number) {
    const cart = await this.cartRepository.findById(cartId);
    if (!cart) throw new Error(CartErrors.cartNotFound);

    const item = cart.items.find((entry) => entry.productId === productId);
    if (!item) throw new Error(CartErrors.itemNotFound);

    const product = this.productRepository ? await this.productRepository.findById(productId) : null;
    if (!product && this.productRepository) throw new Error('Product not found.');
    cart.updateQuantity(productId, quantity, product?.stock ?? Number.MAX_SAFE_INTEGER);
    return this.cartRepository.save(cart);
  }
}
