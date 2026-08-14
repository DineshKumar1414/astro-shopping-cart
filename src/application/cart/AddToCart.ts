import type { CartRepository } from '../../domain/cart/CartRepository';
import type { ProductRepository } from '../../domain/product/ProductRepository';
import { CartItem } from '../../domain/cart/CartItem';
import { CartErrors } from '../../domain/cart/CartErrors';

export class AddToCart {
  constructor(
    private readonly cartRepository: CartRepository,
    private readonly productRepository: ProductRepository,
  ) {}

  async execute(cartId: string, productId: string, quantity: number) {
    const product = await this.productRepository.findById(productId);
    if (!product) throw new Error('Product not found.');

    if (quantity <= 0) throw new Error(CartErrors.invalidQuantity);

    const cart = (await this.cartRepository.findById(cartId)) ?? { id: cartId, items: [] };
    const existing = cart.items.find((item) => item.productId === productId);
    const newQuantity = (existing?.quantity ?? 0) + quantity;

    if (newQuantity > product.stock) {
      throw new Error(CartErrors.invalidStock);
    }

    if (existing) {
      existing.quantity = newQuantity;
      return this.cartRepository.save(cart);
    }

    const item = new CartItem({
      productId: product.id,
      productName: product.name,
      unitPrice: product.price,
      quantity,
    });

    cart.items.push(item);
    return this.cartRepository.save(cart);
  }
}
