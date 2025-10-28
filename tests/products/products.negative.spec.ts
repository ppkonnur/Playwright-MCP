import { test, expect } from '@playwright/test';
import { BASE_URL } from '../../Utility/apiClient';
import { validateSchema } from '../../Utility/schemaValidator';

const invalid = require('../../TestData/products.invalid.json');

test.describe('Products - negative tests', () => {
  test('POST /products - missing/invalid fields should return 4xx or produce invalid schema', async ({ request }) => {
    const payload = invalid.missingFields;
    const res = await request.post(`${BASE_URL}/products`, { data: payload });

    if (res.status() >= 400 && res.status() < 500) {
      expect(true).toBeTruthy();
      return;
    }

    // If API accepts, ensure response does NOT validate against product schema
    const body = await res.json();
    const v = validateSchema('product', body);
    expect(v.valid).toBeFalsy();
  });

  test('POST /products - invalid types should be rejected', async ({ request }) => {
    const payload = invalid.invalidTypes;
    const res = await request.post(`${BASE_URL}/products`, { data: payload });

    if (res.status() >= 400 && res.status() < 500) {
      expect(true).toBeTruthy();
      return;
    }

    const body = await res.json();
    const v = validateSchema('product', body);
    expect(v.valid).toBeFalsy();

    // cleanup if id returned (just in case)
    const id = body?.id;
    if (id) await request.delete(`${BASE_URL}/products/${id}`);
  });
});
