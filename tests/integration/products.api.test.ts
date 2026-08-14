import { describe, expect, it } from 'vitest';
import { POST as createProduct } from '../../src/pages/api/products/index';
import { GET as getProduct, PUT as updateProduct, DELETE as deleteProduct } from '../../src/pages/api/products/[id]';

const makeRequest = (body?: unknown) => ({
  json: async () => body ?? {},
  method: 'POST',
}) as any;

describe('Product API', () => {
  describe('POST /api/products', () => {
    it('creates a product with valid data', async () => {
      const response = await createProduct({
        request: makeRequest({ name: 'Wireless Headphones', price: 2999, stock: 20 }),
      } as any);

      expect(response.status).toBe(201);
      const payload = await response.json();
      expect(payload.success).toBe(true);
      expect(payload.data.name).toBe('Wireless Headphones');
      expect(payload.data.price).toBe(2999);
      expect(payload.data.stock).toBe(20);
      expect(payload.data.id).toBeDefined();
    });

    it('returns error with invalid product data', async () => {
      const response = await createProduct({
        request: makeRequest({ name: '', price: 2999, stock: 20 }),
      } as any);

      expect(response.status).toBeGreaterThanOrEqual(400);
      const payload = await response.json();
      expect(payload.success).toBe(false);
      expect(payload.error).toBeDefined();
    });

    it('returns error when price is zero', async () => {
      const response = await createProduct({
        request: makeRequest({ name: 'Product', price: 0, stock: 20 }),
      } as any);

      expect(response.status).toBeGreaterThanOrEqual(400);
      const payload = await response.json();
      expect(payload.success).toBe(false);
    });

    it('returns error when price is negative', async () => {
      const response = await createProduct({
        request: makeRequest({ name: 'Product', price: -100, stock: 20 }),
      } as any);

      expect(response.status).toBeGreaterThanOrEqual(400);
      const payload = await response.json();
      expect(payload.success).toBe(false);
    });

    it('returns error when stock is negative', async () => {
      const response = await createProduct({
        request: makeRequest({ name: 'Product', price: 100, stock: -5 }),
      } as any);

      expect(response.status).toBeGreaterThanOrEqual(400);
      const payload = await response.json();
      expect(payload.success).toBe(false);
    });
  });

  describe('GET /api/products/:id', () => {
    it('retrieves a product by ID', async () => {
      const createResponse = await createProduct({
        request: makeRequest({ name: 'Bluetooth Speaker', price: 199, stock: 8 }),
      } as any);
      const created = await createResponse.json();
      const productId = created.data.id;

      const response = await getProduct({ params: { id: productId } } as any);

      expect(response.status).toBe(200);
      const payload = await response.json();
      expect(payload.success).toBe(true);
      expect(payload.data.id).toBe(productId);
      expect(payload.data.name).toBe('Bluetooth Speaker');
    });

    it('returns 404 when product does not exist', async () => {
      const response = await getProduct({ params: { id: 'nonexistent-id' } } as any);

      expect(response.status).toBe(404);
      const payload = await response.json();
      expect(payload.success).toBe(false);
      expect(payload.error.code).toBe('PRODUCT_NOT_FOUND');
    });
  });

  describe('PUT /api/products/:id', () => {
    it('updates a product', async () => {
      const createResponse = await createProduct({
        request: makeRequest({ name: 'Old Name', price: 100, stock: 10 }),
      } as any);
      const created = await createResponse.json();
      const productId = created.data.id;

      const response = await updateProduct({
        params: { id: productId },
        request: makeRequest({ name: 'New Name', price: 150, stock: 20 }),
      } as any);

      expect(response.status).toBe(200);
      const payload = await response.json();
      expect(payload.success).toBe(true);
      expect(payload.data.name).toBe('New Name');
      expect(payload.data.price).toBe(150);
      expect(payload.data.stock).toBe(20);
    });

    it('returns 404 when updating non-existent product', async () => {
      const response = await updateProduct({
        params: { id: 'nonexistent-id' },
        request: makeRequest({ name: 'Product', price: 100, stock: 10 }),
      } as any);

      expect(response.status).toBe(404);
      const payload = await response.json();
      expect(payload.success).toBe(false);
      expect(payload.error.code).toBe('PRODUCT_NOT_FOUND');
    });

    it('returns error when updating with invalid data', async () => {
      const createResponse = await createProduct({
        request: makeRequest({ name: 'Product', price: 100, stock: 10 }),
      } as any);
      const created = await createResponse.json();
      const productId = created.data.id;

      const response = await updateProduct({
        params: { id: productId },
        request: makeRequest({ name: '', price: 100, stock: 10 }),
      } as any);

      expect(response.status).toBeGreaterThanOrEqual(400);
      const payload = await response.json();
      expect(payload.success).toBe(false);
    });
  });

  describe('DELETE /api/products/:id', () => {
    it('deletes a product', async () => {
      const createResponse = await createProduct({
        request: makeRequest({ name: 'To Delete', price: 100, stock: 10 }),
      } as any);
      const created = await createResponse.json();
      const productId = created.data.id;

      const deleteResponse = await deleteProduct({ params: { id: productId } } as any);
      expect(deleteResponse.status).toBe(204);

      // Verify it's deleted
      const getResponse = await getProduct({ params: { id: productId } } as any);
      expect(getResponse.status).toBe(404);
    });

    it('returns 404 when deleting non-existent product', async () => {
      const response = await deleteProduct({ params: { id: 'nonexistent-id' } } as any);

      expect(response.status).toBe(404);
    });
  });

  describe('Complete CRUD cycle', () => {
    it('creates, reads, updates, and deletes a product', async () => {
      // CREATE
      const createResponse = await createProduct({
        request: makeRequest({ name: 'Complete Test Product', price: 2499, stock: 15 }),
      } as any);
      expect(createResponse.status).toBe(201);
      const created = await createResponse.json();
      const productId = created.data.id;

      // READ
      const readResponse = await getProduct({ params: { id: productId } } as any);
      expect(readResponse.status).toBe(200);
      const read = await readResponse.json();
      expect(read.data.name).toBe('Complete Test Product');

      // UPDATE
      const updateResponse = await updateProduct({
        params: { id: productId },
        request: makeRequest({ name: 'Updated Product', price: 2999, stock: 25 }),
      } as any);
      expect(updateResponse.status).toBe(200);
      const updated = await updateResponse.json();
      expect(updated.data.name).toBe('Updated Product');

      // DELETE
      const deleteResponse = await deleteProduct({ params: { id: productId } } as any);
      expect(deleteResponse.status).toBe(204);
    });
  });
});
