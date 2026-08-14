import type { APIRoute } from 'astro';
import { RemoveFromCart } from '../../../../../application/cart/RemoveFromCart';
import { UpdateCartItem } from '../../../../../application/cart/UpdateCartItem';
import { DrizzleCartRepository } from '../../../../../infrastructure/repositories/DrizzleCartRepository';
import { InMemoryProductRepository } from '../../../../../infrastructure/repositories/InMemoryProductRepository';
import { successResponse, getErrorResponse } from '../../../../../infrastructure/http/ErrorResponse';
import { cartIdSchema, productIdSchema, updateCartItemSchema } from '../../../../../lib/validation';

const cartRepository = new DrizzleCartRepository();
const updateCartItem = new UpdateCartItem(cartRepository, new InMemoryProductRepository());
const removeFromCart = new RemoveFromCart(cartRepository);

export const PATCH: APIRoute = async ({ params, request }) => {
  try {
    const cartId = cartIdSchema.parse({ cartId: params.cartId ?? 'default' }).cartId;
    const productId = productIdSchema.parse({ productId: params.productId ?? '' }).productId;
    const body = updateCartItemSchema.parse(await request.json());
    const cart = await updateCartItem.execute(cartId, productId, body.quantity);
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

export const DELETE: APIRoute = async ({ params }) => {
  try {
    const cartId = params.cartId ?? 'default';
    const productId = params.productId ?? '';
    const cart = await removeFromCart.execute(cartId, productId);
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
