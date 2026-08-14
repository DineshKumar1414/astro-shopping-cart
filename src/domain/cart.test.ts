import { describe, expect, it } from 'vitest';
import { Cart } from './cart/Cart';
import { CartItem } from './cart/CartItem';

describe('Cart domain', () => {
  describe('creation', () => {
    it('creates an empty cart', () => {
      const cart = new Cart({ id: 'cart-1' });

      expect(cart.items).toHaveLength(0);
      expect(cart.itemCount).toBe(0);
      expect(cart.total).toBe(0);
    });
  });

  describe('adding items', () => {
    it('adds an item to the cart', () => {
      const cart = new Cart({ id: 'cart-1' });
      const item = new CartItem({
        productId: 'p-1',
        productName: 'Wireless Mouse',
        unitPrice: 29.99,
        quantity: 1,
      });

      cart.addItem(item);

      expect(cart.items).toHaveLength(1);
      expect(cart.items[0].productId).toBe('p-1');
      expect(cart.items[0].quantity).toBe(1);
    });

    it('increases quantity when the same product is added again', () => {
      const cart = new Cart({ id: 'cart-1' });
      const item1 = new CartItem({
        productId: 'p-1',
        productName: 'Wireless Mouse',
        unitPrice: 29.99,
        quantity: 2,
      });
      const item2 = new CartItem({
        productId: 'p-1',
        productName: 'Wireless Mouse',
        unitPrice: 29.99,
        quantity: 3,
      });

      cart.addItem(item1);
      cart.addItem(item2);

      expect(cart.items).toHaveLength(1);
      expect(cart.items[0].quantity).toBe(5);
    });

    it('adds multiple different products', () => {
      const cart = new Cart({ id: 'cart-1' });
      const item1 = new CartItem({
        productId: 'p-1',
        productName: 'Mouse',
        unitPrice: 29.99,
        quantity: 1,
      });
      const item2 = new CartItem({
        productId: 'p-2',
        productName: 'Keyboard',
        unitPrice: 89.50,
        quantity: 1,
      });

      cart.addItem(item1);
      cart.addItem(item2);

      expect(cart.items).toHaveLength(2);
      expect(cart.itemCount).toBe(2);
    });
  });

  describe('removing items', () => {
    it('removes an item from the cart', () => {
      const cart = new Cart({ id: 'cart-1' });
      const item = new CartItem({
        productId: 'p-1',
        productName: 'Wireless Mouse',
        unitPrice: 29.99,
        quantity: 2,
      });

      cart.addItem(item);
      cart.removeItem('p-1');

      expect(cart.items).toHaveLength(0);
    });

    it('throws error when removing non-existent item', () => {
      const cart = new Cart({ id: 'cart-1' });

      expect(() => cart.removeItem('p-1')).toThrowError();
    });

    it('preserves other items when removing one', () => {
      const cart = new Cart({ id: 'cart-1' });
      const item1 = new CartItem({
        productId: 'p-1',
        productName: 'Mouse',
        unitPrice: 29.99,
        quantity: 1,
      });
      const item2 = new CartItem({
        productId: 'p-2',
        productName: 'Keyboard',
        unitPrice: 89.50,
        quantity: 1,
      });

      cart.addItem(item1);
      cart.addItem(item2);
      cart.removeItem('p-1');

      expect(cart.items).toHaveLength(1);
      expect(cart.items[0].productId).toBe('p-2');
    });
  });

  describe('updating quantity', () => {
    it('updates the quantity of an item', () => {
      const cart = new Cart({ id: 'cart-1' });
      const item = new CartItem({
        productId: 'p-1',
        productName: 'Wireless Mouse',
        unitPrice: 29.99,
        quantity: 2,
      });

      cart.addItem(item);
      cart.updateQuantity('p-1', 5);

      expect(cart.items[0].quantity).toBe(5);
    });

    it('throws error when updating to zero quantity', () => {
      const cart = new Cart({ id: 'cart-1' });
      const item = new CartItem({
        productId: 'p-1',
        productName: 'Wireless Mouse',
        unitPrice: 29.99,
        quantity: 2,
      });

      cart.addItem(item);
      expect(() => cart.updateQuantity('p-1', 0)).toThrowError(/quantity/i);
    });

    it('rejects negative quantity', () => {
      const cart = new Cart({ id: 'cart-1' });
      const item = new CartItem({
        productId: 'p-1',
        productName: 'Wireless Mouse',
        unitPrice: 29.99,
        quantity: 2,
      });

      cart.addItem(item);
      expect(() => cart.updateQuantity('p-1', -1)).toThrowError(/quantity/i);
    });

    it('throws error when updating non-existent item', () => {
      const cart = new Cart({ id: 'cart-1' });

      expect(() => cart.updateQuantity('p-1', 5)).toThrowError(/not found/i);
    });
  });

  describe('calculations', () => {
    it('calculates total correctly with single item', () => {
      const cart = new Cart({ id: 'cart-1' });
      const item = new CartItem({
        productId: 'p-1',
        productName: 'Mouse',
        unitPrice: 29.99,
        quantity: 2,
      });

      cart.addItem(item);

      // 29.99 * 2 = 59.98
      expect(cart.total).toBe(59.98);
    });

    it('calculates total correctly with multiple items', () => {
      const cart = new Cart({ id: 'cart-1' });
      const item1 = new CartItem({
        productId: 'p-1',
        productName: 'Mouse',
        unitPrice: 29.99,
        quantity: 2,
      });
      const item2 = new CartItem({
        productId: 'p-2',
        productName: 'Keyboard',
        unitPrice: 89.50,
        quantity: 1,
      });

      cart.addItem(item1);
      cart.addItem(item2);

      // 29.99 * 2 + 89.50 * 1 = 59.98 + 89.50 = 149.48
      expect(cart.total).toBe(149.48);
    });

    it('calculates item count correctly', () => {
      const cart = new Cart({ id: 'cart-1' });
      const item1 = new CartItem({
        productId: 'p-1',
        productName: 'Mouse',
        unitPrice: 29.99,
        quantity: 3,
      });
      const item2 = new CartItem({
        productId: 'p-2',
        productName: 'Keyboard',
        unitPrice: 89.50,
        quantity: 2,
      });

      cart.addItem(item1);
      cart.addItem(item2);

      expect(cart.itemCount).toBe(5);
    });

    it('recalculates totals after item removal', () => {
      const cart = new Cart({ id: 'cart-1' });
      const item = new CartItem({
        productId: 'p-1',
        productName: 'Mouse',
        unitPrice: 29.99,
        quantity: 2,
      });

      cart.addItem(item);
      expect(cart.total).toBe(59.98);
      expect(cart.itemCount).toBe(2);

      cart.removeItem('p-1');
      expect(cart.total).toBe(0);
      expect(cart.itemCount).toBe(0);
    });

    it('recalculates totals after quantity update', () => {
      const cart = new Cart({ id: 'cart-1' });
      const item = new CartItem({
        productId: 'p-1',
        productName: 'Mouse',
        unitPrice: 29.99,
        quantity: 2,
      });

      cart.addItem(item);
      expect(cart.total).toBe(59.98);

      cart.updateQuantity('p-1', 5);
      expect(cart.total).toBe(149.95);
      expect(cart.itemCount).toBe(5);
    });

    it('handles decimal prices correctly', () => {
      const cart = new Cart({ id: 'cart-1' });
      const item = new CartItem({
        productId: 'p-1',
        productName: 'Monitor',
        unitPrice: 299.99,
        quantity: 1,
      });

      cart.addItem(item);

      expect(cart.total).toBe(299.99);
    });

    it('handles multiple items with decimal calculations', () => {
      const cart = new Cart({ id: 'cart-1' });
      const item1 = new CartItem({
        productId: 'p-1',
        productName: 'Item 1',
        unitPrice: 10.33,
        quantity: 3,
      });
      const item2 = new CartItem({
        productId: 'p-2',
        productName: 'Item 2',
        unitPrice: 15.67,
        quantity: 2,
      });

      cart.addItem(item1);
      cart.addItem(item2);

      // 10.33 * 3 + 15.67 * 2 = 30.99 + 31.34 = 62.33
      expect(cart.total).toBe(62.33);
    });
  });

  describe('cart operations', () => {
    it('clears the cart', () => {
      const cart = new Cart({ id: 'cart-1' });
      const item = new CartItem({
        productId: 'p-1',
        productName: 'Mouse',
        unitPrice: 29.99,
        quantity: 1,
      });

      cart.addItem(item);
      expect(cart.items).toHaveLength(1);

      cart.clear();

      expect(cart.items).toHaveLength(0);
      expect(cart.itemCount).toBe(0);
      expect(cart.total).toBe(0);
    });

    it('handles complete workflow: add, update, remove', () => {
      const cart = new Cart({ id: 'cart-1' });
      const item1 = new CartItem({
        productId: 'p-1',
        productName: 'Mouse',
        unitPrice: 29.99,
        quantity: 1,
      });
      const item2 = new CartItem({
        productId: 'p-2',
        productName: 'Keyboard',
        unitPrice: 89.50,
        quantity: 1,
      });

      // Add items
      cart.addItem(item1);
      cart.addItem(item2);
      expect(cart.itemCount).toBe(2);

      // Update quantity
      cart.updateQuantity('p-1', 2);
      expect(cart.itemCount).toBe(3);

      // Remove item
      cart.removeItem('p-2');
      expect(cart.items).toHaveLength(1);
      expect(cart.itemCount).toBe(2);
      expect(cart.total).toBe(59.98);
    });
  });
});
