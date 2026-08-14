import type { ProductRepository } from '../../domain/product/ProductRepository';
import { ApiError } from '../../infrastructure/http/ErrorResponse';

export class DeleteProduct {
  constructor(private readonly productRepository: ProductRepository) {}

  async execute(id: string) {
    const product = await this.productRepository.findById(id);
    if (!product) {
      throw new ApiError('PRODUCT_NOT_FOUND', 'Product does not exist', 404);
    }
    await this.productRepository.delete(id);
  }
}
