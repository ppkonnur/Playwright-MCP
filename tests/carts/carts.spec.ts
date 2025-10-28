import { test, expect } from '@playwright/test';
import { BASE_URL } from '../../Utility/apiClient';

test.describe('Carts endpoints', () => {
  test('GET /carts - list carts', async ({ request }) => {
    const res = await request.get(`${BASE_URL}/carts`);
    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(Array.isArray(body)).toBeTruthy();
  });

  test('POST /carts - create cart and cleanup', async ({ request }) => {
    const payload = {
      userId: 1,
      date: '2025-10-27',
      products: [{ productId: 1, quantity: 2 }]
    };
    const res = await request.post(`${BASE_URL}/carts`, { data: payload });
    expect(res.status()).toBeLessThan(300);
    const body = await res.json();
    expect(body).toHaveProperty('id');

    const id = body?.id;
    if (id) {
      await request.delete(`${BASE_URL}/carts/${id}`);
    }
  });

  test('GET /carts/:id - fetch cart', async ({ request }) => {
    // Try fetch id 1
    const res = await request.get(`${BASE_URL}/carts/1`);
    expect([200, 404].includes(res.status())).toBeTruthy();
    if (res.status() === 200) {
      const body = await res.json();
      expect(body).toHaveProperty('id');
      expect(body).toHaveProperty('userId');
    }
  });

  test('PUT /carts/:id - update cart', async ({ request }) => {
    const payload = { userId: 1, date: '2025-10-28', products: [{ productId: 1, quantity: 5 }] };
    const res = await request.put(`${BASE_URL}/carts/1`, { data: payload });
    expect(res.status()).toBeLessThan(300);
  });
});
