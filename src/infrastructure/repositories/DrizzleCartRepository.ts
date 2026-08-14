import type { CartRepository } from '../../domain/cart/CartRepository';
import { Cart } from '../../domain/cart/Cart';
import { CartItem } from '../../domain/cart/CartItem';
import { db } from '../db';
import { carts as cartsTable, cartItems as cartItemsTable } from '../db/schema';
import { eq } from 'drizzle-orm';
import { InMemoryProductRepository } from './InMemoryProductRepository';

const productRepository = new InMemoryProductRepository();

export class DrizzleCartRepository implements CartRepository {
  async findById(id: string): Promise<Cart | null> {
    const cartRow = await db.query.carts.findFirst({
      where: eq(cartsTable.id, id),
    });

    if (!cartRow) {
      // Create empty cart for this ID
      return new Cart({ id, items: [] });
    }

    const itemRows = await db.query.cartItems.findMany({
      where: eq(cartItemsTable.cartId, id),
    });

    const items = itemRows.map((row) => {
      const product = productRepository.findById(row.productId);
      return new CartItem({
        productId: row.productId,
        productName: product?.name ?? 'Product',
        unitPrice: product?.price ?? 0,
        quantity: row.quantity,
      });
    });

    return new Cart({ id, items });
  }

  async save(cart: Cart): Promise<Cart> {
    const now = new Date().toISOString();

    // Check if cart exists
    const existing = await db.query.carts.findFirst({
      where: eq(cartsTable.id, cart.id),
    });

    if (!existing) {
      // Create new cart
      await db
        .insert(cartsTable)
        .values({
          id: cart.id,
          createdAt: now,
          updatedAt: now,
        })
        .run();
    } else {
      // Update cart timestamp
      await db
        .update(cartsTable)
        .set({ updatedAt: now })
        .where(eq(cartsTable.id, cart.id))
        .run();
    }

    // Clear existing items for this cart
    await db.delete(cartItemsTable).where(eq(cartItemsTable.cartId, cart.id)).run();

    // Insert new items
    for (const item of cart.items) {
      await db
        .insert(cartItemsTable)
        .values({
          id: `ci_${cart.id}_${item.productId}_${Date.now()}`,
          cartId: cart.id,
          productId: item.productId,
          quantity: item.quantity,
          createdAt: now,
          updatedAt: now,
        })
        .run();
    }

    return cart;
  }

  async delete(id: string): Promise<void> {
    // Delete cart items first
    await db.delete(cartItemsTable).where(eq(cartItemsTable.cartId, id)).run();
    // Then delete cart
    await db.delete(cartsTable).where(eq(cartsTable.id, id)).run();
  }
}
