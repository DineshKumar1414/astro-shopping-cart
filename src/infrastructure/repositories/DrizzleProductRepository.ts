import type { ProductRepository } from '../../domain/product/ProductRepository';
import { Product } from '../../domain/product/Product';
import { db } from '../db';
import { products as productsTable } from '../db/schema';
import { eq } from 'drizzle-orm';

export class DrizzleProductRepository implements ProductRepository {
  async findById(id: string): Promise<Product | null> {
    const row = await db.query.products.findFirst({
      where: eq(productsTable.id, id),
    });

    if (!row) return null;

    return new Product({
      id: row.id,
      name: row.name,
      price: row.price,
      stock: row.stock,
      image: row.image ?? null,
      createdAt: row.createdAt ? new Date(row.createdAt) : new Date(),
      updatedAt: row.updatedAt ? new Date(row.updatedAt) : new Date(),
    });
  }

  async findAll(): Promise<Product[]> {
    const rows = await db.query.products.findMany();

    return rows.map(
      (row) =>
        new Product({
          id: row.id,
          name: row.name,
          price: row.price,
          stock: row.stock,
          image: row.image ?? null,
          createdAt: row.createdAt ? new Date(row.createdAt) : new Date(),
          updatedAt: row.updatedAt ? new Date(row.updatedAt) : new Date(),
        }),
    );
  }

  async save(product: Product): Promise<Product> {
    const now = new Date().toISOString();

    // Check if product exists
    const existing = await db.query.products.findFirst({
      where: eq(productsTable.id, product.id),
    });

    if (existing) {
      // Update existing product
      await db
        .update(productsTable)
        .set({
          name: product.name,
          price: product.price,
          stock: product.stock,
          image: product.image ?? null,
          updatedAt: now,
        })
        .where(eq(productsTable.id, product.id))
        .run();
    } else {
      // Insert new product
      await db
        .insert(productsTable)
        .values({
          id: product.id,
          name: product.name,
          price: product.price,
          stock: product.stock,
          image: product.image ?? null,
          createdAt: now,
          updatedAt: now,
        })
        .run();
    }

    return product;
  }

  async delete(id: string): Promise<void> {
    await db.delete(productsTable).where(eq(productsTable.id, id)).run();
  }
}

export const drizzleProductRepository = new DrizzleProductRepository();
