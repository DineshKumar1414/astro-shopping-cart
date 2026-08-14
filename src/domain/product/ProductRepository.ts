import type { Product } from './Product';

export interface ProductRepository {
  findById(id: string): Promise<Product | null> | Product | null;
  findAll(): Promise<Product[]> | Product[];
  save(product: Product): Promise<Product> | Product;
  delete(id: string): Promise<void> | void;
}
