import { describe, expect, it } from 'vitest';
import { addItemToCart, createCartSummary, getProducts } from './cartUseCases';
import { InMemoryCartRepository } from '../infrastructure/repositories/inMemoryCartRepository';

describe('Cart use cases', () => {
  it('adds an item and produces a cart summary', () => {
    const repo = new InMemoryCartRepository();
    const cart = addItemToCart({ repo, cartId: 'cart-1', productId: 'p-1', quantity: 2 });

    expect(cart.items).toHaveLength(1);
    expect(createCartSummary(cart)).toMatchObject({ itemCount: 2, subtotal: 59.98 });
  });

  it('returns the seed catalog products', () => {
    const products = getProducts();

    expect(products.length).toBeGreaterThan(0);
    expect(products[0]).toMatchObject({ id: expect.any(String), name: expect.any(String) });
  });
});
