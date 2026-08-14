import type { ProductRepository } from '../../domain/product/ProductRepository';
import { Product } from '../../domain/product/Product';

export class UpdateProduct {
  constructor(private readonly productRepository: ProductRepository) {}

  async execute(id: string, input: { name: string; price: number; stock: number; image?: string | null }) {
    const existing = await this.productRepository.findById(id);
    if (!existing) throw new Error('Product not found.');

    const updated = new Product({
      id: existing.id,
      name: input.name,
      price: input.price,
      stock: input.stock,
      image: input.image ?? existing.image ?? null,
      createdAt: existing.createdAt,
      updatedAt: new Date(),
    });

    return this.productRepository.save(updated);
  }
}
