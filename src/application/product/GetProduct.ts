import type { ProductRepository } from '../../domain/product/ProductRepository';

export class GetProduct {
  constructor(private readonly productRepository: ProductRepository) {}

  async execute(id: string) {
    return this.productRepository.findById(id);
  }
}
