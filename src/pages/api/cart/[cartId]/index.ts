import type { APIRoute } from 'astro';
import { GetCart } from '../../../../application/cart/GetCart';
import { DrizzleCartRepository } from '../../../../infrastructure/repositories/DrizzleCartRepository';
import { successResponse, getErrorResponse } from '../../../../infrastructure/http/ErrorResponse';

const cartRepository = new DrizzleCartRepository();
const getCart = new GetCart(cartRepository);

export const GET: APIRoute = async ({ params }) => {
  try {
    const cartId = params.cartId ?? 'default';
    const cart = await getCart.execute(cartId);
    return new Response(JSON.stringify(successResponse(cart)), {
      status: 200,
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
