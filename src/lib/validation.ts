import { z } from 'zod';

export const cartItemSchema = z.object({
  productId: z.string().min(1, 'Product id is required.'),
  quantity: z.number().int().positive('Quantity must be a positive integer.'),
});

export const updateCartItemSchema = z.object({
  quantity: z.number().int().min(0, 'Quantity must be zero or greater.'),
});

export const cartIdSchema = z.object({
  cartId: z.string().min(1, 'Cart id is required.'),
});

export const productIdSchema = z.object({
  productId: z.string().min(1, 'Product id is required.'),
});
