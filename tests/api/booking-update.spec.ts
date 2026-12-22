import { test, expect } from '../fixtures';
import { bookingData } from '../utils/test-data';
import { requireEnv } from '../utils/env';

// ข้อมูลใหม่ที่ต่างจากตอนสร้างทุก field
const updatedData = bookingData({
  firstname: 'Kit',
  lastname: 'Updated',
  totalprice: 2500,
  depositpaid: false,
  bookingdates: { checkin: '2027-02-01', checkout: '2027-02-05' },
  additionalneeds: 'Late checkout',
});

// PUT

test('PUT-01 update with token changes all fields', async ({ bookingApi, booking, token }) => {
  const response = await bookingApi.updateBooking(booking.id, updatedData, token);
  expect(response.status()).toBe(200);
  expect(await response.json()).toEqual(updatedData);

  const saved = await bookingApi.getBooking(booking.id);
  expect(await saved.json()).toEqual(updatedData);
});

test('PUT-02 update with Basic auth changes all fields', async ({ bookingApi, booking }) => {
  const response = await bookingApi.updateBookingWithBasicAuth(
    booking.id, updatedData, requireEnv('RB_USERNAME'), requireEnv('RB_PASSWORD')
  );
  expect(response.status()).toBe(200);
  expect(await response.json()).toEqual(updatedData);

  const saved = await bookingApi.getBooking(booking.id);
  expect(await saved.json()).toEqual(updatedData);
});

test('PUT-03 update without token is rejected and data is unchanged', async ({ bookingApi, booking }) => {
  const response = await bookingApi.updateBooking(booking.id, updatedData);
  expect(response.status()).toBe(403);

  const after = await bookingApi.getBooking(booking.id);
  expect(await after.json()).toEqual(booking.data);
});

test('PUT-04 update with invalid token is rejected and data is unchanged', async ({ bookingApi, booking }) => {
  const response = await bookingApi.updateBooking(booking.id, updatedData, 'invalidtoken123');
  expect(response.status()).toBe(403);

  const after = await bookingApi.getBooking(booking.id);
  expect(await after.json()).toEqual(booking.data);
});

test('PUT-05 update without lastname returns 400 and data is unchanged', async ({ bookingApi, booking, token }) => {
  const data: Record<string, any> = bookingData({ firstname: 'Kit' });
  delete data.lastname;

  const response = await bookingApi.updateBooking(booking.id, data, token);
  expect(response.status()).toBe(400);

  const after = await bookingApi.getBooking(booking.id);
  expect(await after.json()).toEqual(booking.data);
});

// PATCH

test('PATCH-01 partial update changes only the sent fields', async ({ bookingApi, booking, token }) => {
  const patch = { firstname: 'Patched', totalprice: 999 };
  const response = await bookingApi.partialUpdateBooking(booking.id, patch, token);
  expect(response.status()).toBe(200);
  expect(await response.json()).toEqual({ ...booking.data, ...patch });

  const saved = await bookingApi.getBooking(booking.id);
  expect(await saved.json()).toEqual({ ...booking.data, ...patch });
});

test('PATCH-02 partial update without token is rejected and data is unchanged', async ({ bookingApi, booking }) => {
  const response = await bookingApi.partialUpdateBooking(booking.id, { firstname: 'Patched' });
  expect(response.status()).toBe(403);

  const after = await bookingApi.getBooking(booking.id);
  expect(await after.json()).toEqual(booking.data);
});

// DELETE

test('DEL-01 delete with token removes the booking', async ({ bookingApi, booking, token }) => {
  const response = await bookingApi.deleteBooking(booking.id, token);
  expect(response.status()).toBe(201);

  const after = await bookingApi.getBooking(booking.id);
  expect(after.status()).toBe(404);
});

test('DEL-02 delete without token is rejected and booking still exists', async ({ bookingApi, booking }) => {
  const response = await bookingApi.deleteBooking(booking.id);
  expect(response.status()).toBe(403);

  const after = await bookingApi.getBooking(booking.id);
  expect(after.status()).toBe(200);
});

test('DEL-03 delete unknown id returns 405', async ({ bookingApi, token }) => {
  const response = await bookingApi.deleteBooking(999999999, token);
  expect(response.status()).toBe(405);
});

// Idempotency

test('IDEM-01 same PUT twice gives the same result', async ({ bookingApi, booking, token }) => {
  const first = await bookingApi.updateBooking(booking.id, updatedData, token);
  const second = await bookingApi.updateBooking(booking.id, updatedData, token);
  expect(first.status()).toBe(200);
  expect(second.status()).toBe(200);
  expect(await second.json()).toEqual(await first.json());

  const saved = await bookingApi.getBooking(booking.id);
  expect(await saved.json()).toEqual(updatedData);
});

test('IDEM-02 second DELETE of the same id returns 405', async ({ bookingApi, booking, token }) => {
  const first = await bookingApi.deleteBooking(booking.id, token);
  const second = await bookingApi.deleteBooking(booking.id, token);
  expect(first.status()).toBe(201);
  expect(second.status()).toBe(405);

  const after = await bookingApi.getBooking(booking.id);
  expect(after.status()).toBe(404);
});