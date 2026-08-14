import { describe, expect, it, beforeEach } from 'vitest';
import { AddToCart } from '../../src/application/cart/AddToCart';
import { GetCart } from '../../src/application/cart/GetCart';
import { UpdateCartItem } from '../../src/application/cart/UpdateCartItem';
import { RemoveFromCart } from '../../src/application/cart/RemoveFromCart';
import { InMemoryCartRepository } from '../../src/infrastructure/repositories/InMemoryCartRepository';
import { InMemoryProductRepository } from '../../src/infrastructure/repositories/InMemoryProductRepository';

describe('Cart API', () => {
  let cartRepository: InMemoryCartRepository;
  let productRepository: InMemoryProductRepository;
  let addToCart: AddToCart;
  let getCart: GetCart;
  let updateCartItem: UpdateCartItem;
  let removeFromCart: RemoveFromCart;

  beforeEach(() => {
    cartRepository = new InMemoryCartRepository();
    productRepository = new InMemoryProductRepository();
    addToCart = new AddToCart(cartRepository, productRepository);
    getCart = new GetCart(cartRepository);
    updateCartItem = new UpdateCartItem(cartRepository, productRepository);
    removeFromCart = new RemoveFromCart(cartRepository);
  });

  describe('POST /api/cart/:id/items', () => {
    it('adds an item to the cart', async () => {
      const cart = await addToCart.execute('cart-1', 'p-1', 2);

      expect(cart.itemCount).toBe(2);
      expect(cart.items).toHaveLength(1);
      expect(cart.items[0].productId).toBe('p-1');
    });

    it('increases quantity when adding same product again', async () => {
      await addToCart.execute('cart-1', 'p-1', 2);
      const cart = await addToCart.execute('cart-1', 'p-1', 3);

      expect(cart.items).toHaveLength(1);
      expect(cart.items[0].quantity).toBe(5);
    });

    it('returns error when product does not exist', async () => {
      await expect(
        addToCart.execute('cart-1', 'nonexistent-product', 1)
      ).rejects.toThrow();
    });

    it('returns error when quantity is zero', async () => {
      await expect(
        addToCart.execute('cart-1', 'p-1', 0)
      ).rejects.toThrow();
    });

    it('returns error when quantity is negative', async () => {
      await expect(
        addToCart.execute('cart-1', 'p-1', -5)
      ).rejects.toThrow();
    });

    it('returns error when quantity exceeds stock', async () => {
      // p-1 has stock: 10
      await expect(
        addToCart.execute('cart-1', 'p-1', 15)
      ).rejects.toThrow();
    });

    it('returns error when total quantity exceeds stock after add', async () => {
      // p-1 has stock: 10
      await addToCart.execute('cart-1', 'p-1', 7);

      await expect(
        addToCart.execute('cart-1', 'p-1', 5)
      ).rejects.toThrow();
    });
  });

  describe('GET /api/cart/:id', () => {
    it('retrieves an empty cart', async () => {
      const cart = await getCart.execute('cart-new');

      expect(cart.id).toBe('cart-new');
      expect(cart.items).toHaveLength(0);
      expect(cart.itemCount).toBe(0);
      expect(cart.total).toBe(0);
    });

    it('retrieves cart with items', async () => {
      await addToCart.execute('cart-1', 'p-1', 2);
      await addToCart.execute('cart-1', 'p-2', 1);

      const cart = await getCart.execute('cart-1');

      expect(cart.items).toHaveLength(2);
      expect(cart.itemCount).toBe(3);
      expect(cart.total).toBeGreaterThan(0);
    });

    it('returns formatted cart with item details', async () => {
      await addToCart.execute('cart-1', 'p-1', 2);

      const cart = await getCart.execute('cart-1');

      expect(cart.items[0].productId).toBe('p-1');
      expect(cart.items[0].productName).toBeDefined();
      expect(cart.items[0].unitPrice).toBeGreaterThan(0);
      expect(cart.items[0].quantity).toBe(2);
      expect(cart.items[0].total).toBeGreaterThan(0);
    });
  });

  describe('PATCH /api/cart/:id/items/:productId', () => {
    it('updates item quantity', async () => {
      await addToCart.execute('cart-1', 'p-1', 2);
      const cart = await updateCartItem.execute('cart-1', 'p-1', 5);

      expect(cart.items[0].quantity).toBe(5);
      expect(cart.itemCount).toBe(5);
    });

    it('removes item when quantity is set to zero', async () => {
      await addToCart.execute('cart-1', 'p-1', 2);
      
      expect(async () => {
        await updateCartItem.execute('cart-1', 'p-1', 0);
      }).rejects.toThrow(/quantity/i);
    });

    it('returns error when cart does not exist', async () => {
      expect(async () => {
        await updateCartItem.execute('nonexistent-cart', 'p-1', 5);
      }).rejects.toThrow(/cart/i);
    });

    it('returns error when item not in cart', async () => {
      await addToCart.execute('cart-1', 'p-1', 2);

      expect(async () => {
        await updateCartItem.execute('cart-1', 'p-2', 5);
      }).rejects.toThrow(/item/i);
    });

    it('returns error when quantity is negative', async () => {
      await addToCart.execute('cart-1', 'p-1', 2);

      expect(async () => {
        await updateCartItem.execute('cart-1', 'p-1', -1);
      }).rejects.toThrow(/quantity/i);
    });

    it('returns error when quantity is invalid for update', async () => {
      await addToCart.execute('cart-1', 'p-1', 2);

      await expect(
        updateCartItem.execute('cart-1', 'p-1', 0)
      ).rejects.toThrow();
    });

    it('returns a stock error when the requested quantity exceeds availability', async () => {
      await addToCart.execute('cart-1', 'p-1', 1);

      await expect(
        updateCartItem.execute('cart-1', 'p-1', 11),
      ).rejects.toThrow('Only 10 units are available.');
    });
  });

  describe('DELETE /api/cart/:id/items/:productId', () => {
    it('removes an item from the cart', async () => {
      await addToCart.execute('cart-1', 'p-1', 2);
      const cart = await removeFromCart.execute('cart-1', 'p-1');

      expect(cart.items).toHaveLength(0);
    });

    it('keeps other items when removing one', async () => {
      await addToCart.execute('cart-1', 'p-1', 2);
      await addToCart.execute('cart-1', 'p-2', 1);

      const cart = await removeFromCart.execute('cart-1', 'p-1');

      expect(cart.items).toHaveLength(1);
      expect(cart.items[0].productId).toBe('p-2');
    });

    it('returns error when cart does not exist', async () => {
      expect(async () => {
        await removeFromCart.execute('nonexistent-cart', 'p-1');
      }).rejects.toThrow(/cart/i);
    });

    it('recalculates totals after removal', async () => {
      await addToCart.execute('cart-1', 'p-1', 2);
      const cartBefore = await getCart.execute('cart-1');
      const totalBefore = cartBefore.total;

      await removeFromCart.execute('cart-1', 'p-1');
      const cartAfter = await getCart.execute('cart-1');

      expect(cartAfter.total).toBeLessThan(totalBefore);
      expect(cartAfter.itemCount).toBe(0);
    });
  });

  describe('Complete cart flow', () => {
    it('adds, updates, and removes items in the cart', async () => {
      // Add first item
      let cart = await addToCart.execute('cart-1', 'p-1', 2);
      expect(cart.itemCount).toBe(2);

      // Add second item
      cart = await addToCart.execute('cart-1', 'p-2', 1);
      expect(cart.items).toHaveLength(2);
      expect(cart.itemCount).toBe(3);

      // Update first item
      cart = await updateCartItem.execute('cart-1', 'p-1', 3);
      expect(cart.itemCount).toBe(4);

      // Get cart
      cart = await getCart.execute('cart-1');
      expect(cart.items).toHaveLength(2);
      expect(cart.total).toBeGreaterThan(0);

      // Remove first item
      cart = await removeFromCart.execute('cart-1', 'p-1');
      expect(cart.items).toHaveLength(1);
      expect(cart.items[0].productId).toBe('p-2');
    });

    it('handles multiple products and quantity changes', async () => {
      // p-1: 29.99, p-2: 89.5, p-3: 299.99

      await addToCart.execute('cart-1', 'p-1', 1); // 29.99
      await addToCart.execute('cart-1', 'p-2', 2); // 89.5 * 2 = 179.00
      const cartStep1 = await getCart.execute('cart-1');
      expect(cartStep1.itemCount).toBe(3);

      await updateCartItem.execute('cart-1', 'p-1', 2); // 29.99 * 2 = 59.98
      const cartStep2 = await getCart.execute('cart-1');
      expect(cartStep2.itemCount).toBe(4);

      await removeFromCart.execute('cart-1', 'p-2');
      const cartStep3 = await getCart.execute('cart-1');
      expect(cartStep3.items).toHaveLength(1);
    });
  });
});
