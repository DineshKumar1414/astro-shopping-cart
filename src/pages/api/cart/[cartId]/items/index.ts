import type { APIRoute } from 'astro';
import { AddToCart } from '../../../../../application/cart/AddToCart';
import { DrizzleCartRepository } from '../../../../../infrastructure/repositories/DrizzleCartRepository';
import { InMemoryProductRepository } from '../../../../../infrastructure/repositories/InMemoryProductRepository';
import { successResponse, getErrorResponse } from '../../../../../infrastructure/http/ErrorResponse';

const cartRepository = new DrizzleCartRepository();
const productRepository = new InMemoryProductRepository();
const addToCart = new AddToCart(cartRepository, productRepository);

export const POST: APIRoute = async ({ params, request }) => {
  try {
    const cartId = params.cartId ?? 'default';
    const body = await request.json();

    const cart = await addToCart.execute(cartId, body.productId, Number(body.quantity ?? 1));

    return new Response(JSON.stringify(successResponse(cart)), {
      status: 201,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    const { status, body } = getErrorResponse(error);
    return new Response(JSON.stringify(body), {
      status,
      headers: { 'Content-Type': 'application/json' },
    });
  }
};
