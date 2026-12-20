import { test, expect } from '@playwright/test';

test('HC-01 health check returns 201', async ({ request }) => {
  const response = await request.get('/ping');
  expect(response.status()).toBe(201);
});