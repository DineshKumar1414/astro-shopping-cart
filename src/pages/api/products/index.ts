import type { APIRoute } from 'astro';
import { CreateProduct } from '../../../application/product/CreateProduct';
import { inMemoryProductRepository } from '../../../infrastructure/repositories/InMemoryProductRepository';
import { successResponse, getErrorResponse } from '../../../infrastructure/http/ErrorResponse';

const createProduct = new CreateProduct(inMemoryProductRepository);

export const POST: APIRoute = async ({ request }) => {
  try {
    const body = await request.json();
    const product = await createProduct.execute({
      id: `prod_${Date.now()}`,
      name: body.name,
      price: Number(body.price),
      stock: Number(body.stock),
      image: body.image ?? null,
    });

    return new Response(
      JSON.stringify(
        successResponse({
          id: product.id,
          name: product.name,
          price: product.price,
          stock: product.stock,
          image: product.image,
        }),
      ),
      {
        status: 201,
        headers: { 'Content-Type': 'application/json' },
      },
    );
  } catch (error) {
    const { status, body } = getErrorResponse(error);
    return new Response(JSON.stringify(body), {
      status,
      headers: { 'Content-Type': 'application/json' },
    });
  }
};
