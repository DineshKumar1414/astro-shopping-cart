import type { ProductRepository } from '../../domain/product/ProductRepository';
import { Product } from '../../domain/product/Product';

export class CreateProduct {
  constructor(private readonly productRepository: ProductRepository) {}

  async execute(input: { id: string; name: string; price: number; stock: number; image?: string | null }) {
    const product = new Product(input);
    return this.productRepository.save(product);
  }
}
