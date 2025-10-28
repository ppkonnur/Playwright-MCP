import { test, expect } from '@playwright/test';
import { BASE_URL } from '../../Utility/apiClient';
import { validateSchema } from '../../Utility/schemaValidator';

const invalid = require('../../TestData/carts.invalid.json');

test.describe('Carts - negative tests', () => {
  test('POST /carts - missing products should return 4xx or invalid schema', async ({ request }) => {
    const payload = invalid.missingProducts;
    const res = await request.post(`${BASE_URL}/carts`, { data: payload });
    if (res.status() >= 400 && res.status() < 500) return;

    const body = await res.json();
    const v = validateSchema('cart', body);
    expect(v.valid).toBeFalsy();
  });

  test('POST /carts - negative quantity should be rejected', async ({ request }) => {
    const payload = invalid.invalidQuantity;
    const res = await request.post(`${BASE_URL}/carts`, { data: payload });
    if (res.status() >= 400 && res.status() < 500) return;

    const body = await res.json();
    const v = validateSchema('cart', body);
    expect(v.valid).toBeFalsy();

    if (body?.id) await request.delete(`${BASE_URL}/carts/${body.id}`);
  });
});
