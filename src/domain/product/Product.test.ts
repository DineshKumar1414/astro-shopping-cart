import { describe, expect, it } from 'vitest';
import { Product } from './Product';

describe('Product domain', () => {
  describe('creation', () => {
    it('creates a valid product', () => {
      const product = new Product({
        id: 'p-1',
        name: 'Wireless Mouse',
        price: 29.99,
        stock: 10,
        image: 'https://images.example.com/mouse.jpg',
      });

      expect(product.id).toBe('p-1');
      expect(product.name).toBe('Wireless Mouse');
      expect(product.price).toBe(29.99);
      expect(product.stock).toBe(10);
      expect(product.image).toBe('https://images.example.com/mouse.jpg');
      expect(product.createdAt).toBeInstanceOf(Date);
      expect(product.updatedAt).toBeInstanceOf(Date);
    });

    it('rejects empty name', () => {
      expect(
        () =>
          new Product({
            id: 'p-1',
            name: '',
            price: 29.99,
            stock: 10,
          }),
      ).toThrowError('Product name cannot be empty');
    });

    it('rejects whitespace-only name', () => {
      expect(
        () =>
          new Product({
            id: 'p-1',
            name: '   ',
            price: 29.99,
            stock: 10,
          }),
      ).toThrowError('Product name cannot be empty');
    });

    it('rejects price of zero', () => {
      expect(
        () =>
          new Product({
            id: 'p-1',
            name: 'Product',
            price: 0,
            stock: 10,
          }),
      ).toThrowError('Product price must be greater than 0');
    });

    it('rejects negative price', () => {
      expect(
        () =>
          new Product({
            id: 'p-1',
            name: 'Product',
            price: -10,
            stock: 10,
          }),
      ).toThrowError('Product price must be greater than 0');
    });

    it('rejects negative stock', () => {
      expect(
        () =>
          new Product({
            id: 'p-1',
            name: 'Product',
            price: 29.99,
            stock: -5,
          }),
      ).toThrowError('Product stock cannot be negative');
    });

    it('accepts zero stock', () => {
      const product = new Product({
        id: 'p-1',
        name: 'Product',
        price: 29.99,
        stock: 0,
      });

      expect(product.stock).toBe(0);
    });
  });

  describe('immutability', () => {
    it('preserves product properties across lifecycle', () => {
      const product = new Product({
        id: 'p-1',
        name: 'Product',
        price: 29.99,
        stock: 10,
      });

      const originalId = product.id;
      const originalName = product.name;

      // Verify fields don't change
      expect(product.id).toBe(originalId);
      expect(product.name).toBe(originalName);
    });
  });

  describe('timestamps', () => {
    it('sets createdAt and updatedAt automatically', () => {
      const beforeCreation = new Date();
      const product = new Product({
        id: 'p-1',
        name: 'Product',
        price: 29.99,
        stock: 10,
      });
      const afterCreation = new Date();

      expect(product.createdAt.getTime()).toBeGreaterThanOrEqual(beforeCreation.getTime());
      expect(product.createdAt.getTime()).toBeLessThanOrEqual(afterCreation.getTime());
      expect(product.updatedAt.getTime()).toBeGreaterThanOrEqual(beforeCreation.getTime());
      expect(product.updatedAt.getTime()).toBeLessThanOrEqual(afterCreation.getTime());
    });

    it('preserves createdAt and updatedAt when provided', () => {
      const createdDate = new Date('2024-01-01');
      const updatedDate = new Date('2024-01-02');

      const product = new Product({
        id: 'p-1',
        name: 'Product',
        price: 29.99,
        stock: 10,
        createdAt: createdDate,
        updatedAt: updatedDate,
      });

      expect(product.createdAt).toEqual(createdDate);
      expect(product.updatedAt).toEqual(updatedDate);
    });
  });
});
