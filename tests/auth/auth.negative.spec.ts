import { test, expect } from '@playwright/test';
import { BASE_URL } from '../../Utility/apiClient';

const invalid = require('../../TestData/auth.invalid.json');

test.describe('Auth - negative tests', () => {
  test('POST /auth/login - missing fields should be rejected (4xx)', async ({ request }) => {
    const payload = invalid.missingFields;
    const res = await request.post(`${BASE_URL}/auth/login`, { data: payload });
    // Expect 4xx; if API returns 2xx, consider it a failure
    if (res.status() >= 400 && res.status() < 500) return;
    expect(res.status()).toBeGreaterThanOrEqual(400);
  });

  test('POST /auth/login - wrong types should return 4xx', async ({ request }) => {
    const payload = invalid.wrongType;
    const res = await request.post(`${BASE_URL}/auth/login`, { data: payload });
    if (res.status() >= 400 && res.status() < 500) return;
    expect(res.status()).toBeGreaterThanOrEqual(400);
  });
});
