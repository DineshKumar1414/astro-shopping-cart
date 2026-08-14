import type { APIRoute } from 'astro';
import { GetProduct } from '../../../application/product/GetProduct';
import { UpdateProduct } from '../../../application/product/UpdateProduct';
import { DeleteProduct } from '../../../application/product/DeleteProduct';
import { inMemoryProductRepository } from '../../../infrastructure/repositories/InMemoryProductRepository';
import { successResponse, getErrorResponse, ApiError } from '../../../infrastructure/http/ErrorResponse';

const getProduct = new GetProduct(inMemoryProductRepository);
const updateProduct = new UpdateProduct(inMemoryProductRepository);
const deleteProduct = new DeleteProduct(inMemoryProductRepository);

export const GET: APIRoute = async ({ params }) => {
  try {
    const product = await getProduct.execute(params.id ?? '');

    if (!product) {
      throw new ApiError('PRODUCT_NOT_FOUND', 'Product does not exist', 404);
    }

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
      { status: 200, headers: { 'Content-Type': 'application/json' } },
    );
  } catch (error) {
    const { status, body } = getErrorResponse(error);
    return new Response(JSON.stringify(body), {
      status,
      headers: { 'Content-Type': 'application/json' },
    });
  }
};

export const PUT: APIRoute = async ({ params, request }) => {
  try {
    const body = await request.json();
    const product = await updateProduct.execute(params.id ?? '', {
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
      { status: 200, headers: { 'Content-Type': 'application/json' } },
    );
  } catch (error) {
    const { status, body } = getErrorResponse(error);
    return new Response(JSON.stringify(body), {
      status,
      headers: { 'Content-Type': 'application/json' },
    });
  }
};

export const DELETE: APIRoute = async ({ params }) => {
  try {
    await deleteProduct.execute(params.id ?? '');
    return new Response(null, { status: 204 });
  } catch (error) {
    const { status, body } = getErrorResponse(error);
    return new Response(JSON.stringify(body), {
      status,
      headers: { 'Content-Type': 'application/json' },
    });
  }
};
