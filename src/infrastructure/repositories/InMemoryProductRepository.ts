import type { ProductRepository } from '../../domain/product/ProductRepository';
import { Product } from '../../domain/product/Product';

const seedProducts = [
  new Product({ id: 'p-1', name: 'Wireless Mouse', price: 29.99, stock: 10 }),
  new Product({ id: 'p-2', name: 'Mechanical Keyboard', price: 4999, stock: 8 }),
  new Product({ id: 'p-3', name: '4K Monitor', price: 29999, stock: 5 }),
  new Product({ id: 'p-4', name: 'Wireless Headphones', price: 2999, stock: 3 }),
];

export class InMemoryProductRepository implements ProductRepository {
  private products = new Map(seedProducts.map((product) => [product.id, product]));

  findById(id: string): Product | null {
    return this.products.get(id) ?? null;
  }

  findAll(): Product[] {
    return [...this.products.values()];
  }

  save(product: Product): Product {
    this.products.set(product.id, product);
    return product;
  }

  delete(id: string): void {
    this.products.delete(id);
  }
}

export const inMemoryProductRepository = new InMemoryProductRepository();
