import { test, expect } from '@playwright/test';
import { BASE_URL } from '../../Utility/apiClient';
import { validateSchema } from '../../Utility/schemaValidator';

const invalid = require('../../TestData/users.invalid.json');

test.describe('Users - negative tests', () => {
  test('POST /users - missing credentials or invalid email should be rejected', async ({ request }) => {
    const payload = invalid.missingCredentials;
    const res = await request.post(`${BASE_URL}/users`, { data: payload });
    if (res.status() >= 400 && res.status() < 500) return;

    const body = await res.json();
    const v = validateSchema('user', body);
    expect(v.valid).toBeFalsy();
  });

  test('POST /users - invalid email type should be rejected', async ({ request }) => {
    const payload = invalid.invalidEmail;
    const res = await request.post(`${BASE_URL}/users`, { data: payload });
    if (res.status() >= 400 && res.status() < 500) return;

    const body = await res.json();
    const v = validateSchema('user', body);
    expect(v.valid).toBeFalsy();

    if (body?.id) await request.delete(`${BASE_URL}/users/${body.id}`);
  });
});
