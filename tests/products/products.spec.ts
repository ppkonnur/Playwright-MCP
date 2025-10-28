import { test, expect } from '@playwright/test';
import { BASE_URL } from '../../Utility/apiClient';

// Note: using request fixture directly. Tests assume the FakeStoreAPI public endpoints.

test.describe('Products endpoints', () => {
  test('GET /products - list products', async ({ request }) => {
    const response = await request.get(`${BASE_URL}/products`);
    expect(response.status()).toBe(200);
    const body = await response.json();
    expect(Array.isArray(body)).toBeTruthy();
    if (body.length > 0) {
      const p = body[0];
      expect(p).toHaveProperty('id');
      expect(p).toHaveProperty('title');
      expect(p).toHaveProperty('price');
    }
  });

  test('POST /products - create product then cleanup', async ({ request }) => {
    const payload = {
      title: 'Test Product',
      price: 9.99,
      description: 'A product for testing',
      category: 'test',
      image: 'https://example.com/image.png'
    };

    const res = await request.post(`${BASE_URL}/products`, { data: payload });
    expect(res.status()).toBeLessThan(300);
    const body = await res.json();
    expect(body).toMatchObject(expect.objectContaining({ title: payload.title, price: payload.price }));

    // cleanup if id returned
    const id = body?.id;
    if (id) {
      await request.delete(`${BASE_URL}/products/${id}`);
    }
  });

  test('GET /products/:id and PUT', async ({ request }) => {
    // Use product id 1 as an existing resource
    const getRes = await request.get(`${BASE_URL}/products/1`);
    expect(getRes.status()).toBe(200);
    const product = await getRes.json();
    expect(product).toHaveProperty('id', 1);

    // Try update (PUT)
    const updatePayload = {
      title: 'Updated Test Product',
      price: 19.99,
      description: 'Updated product for automated testing',
      category: 'test-updated',
      image: 'https://example.com/image-updated.png'
    };
    const putRes = await request.put(`${BASE_URL}/products/1`, { data: updatePayload });
    // FakeStoreAPI may return 200; accept < 300
    expect(putRes.status()).toBeLessThan(300);
    const updated = await putRes.json();
    expect(updated).toMatchObject(expect.objectContaining({ title: updatePayload.title }));
  });

  test('DELETE /products/:id - not failing on non-existent id', async ({ request }) => {
    // Delete a high id (may return 200 or 404 depending on API); assert not 500
    const res = await request.delete(`${BASE_URL}/products/999999`);
    expect([200, 404].includes(res.status())).toBeTruthy();
  });
});
