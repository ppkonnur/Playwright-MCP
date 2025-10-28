import { test, expect } from '@playwright/test';
import { BASE_URL } from '../../Utility/apiClient';

test.describe('Users endpoints', () => {
  test('GET /users - list users', async ({ request }) => {
    const res = await request.get(`${BASE_URL}/users`);
    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(Array.isArray(body)).toBeTruthy();
  });

  test('POST /users - create user then cleanup', async ({ request }) => {
    const payload = {
      username: 'tester',
      email: 'tester@example.com',
      password: 'P@ssw0rd',
      name: { firstname: 'Test', lastname: 'User' },
      address: { city: 'Testville', street: '1 Test St', number: 123, zipcode: '12345' }
    };

    const res = await request.post(`${BASE_URL}/users`, { data: payload });
    expect(res.status()).toBeLessThan(300);
    const body = await res.json();
    expect(body).toHaveProperty('id');

    // Cleanup
    const id = body?.id;
    if (id) {
      await request.delete(`${BASE_URL}/users/${id}`);
    }
  });

  test('GET /users/:id - fetch user', async ({ request }) => {
    const res = await request.get(`${BASE_URL}/users/1`);
    expect([200, 404].includes(res.status())).toBeTruthy();
  });

  test('PUT /users/:id - update user', async ({ request }) => {
    const payload = { username: 'tester-updated', email: 'tester-updated@example.com', name: { firstname: 'Updated', lastname: 'User' } };
    const res = await request.put(`${BASE_URL}/users/1`, { data: payload });
    expect(res.status()).toBeLessThan(300);
  });
});
