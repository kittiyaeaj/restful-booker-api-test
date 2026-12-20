import { test, expect } from '../fixtures';

test('HC-01 health check returns 201', async ({ bookingApi }) => {
  const response = await bookingApi.ping();
  expect(response.status()).toBe(201);
});