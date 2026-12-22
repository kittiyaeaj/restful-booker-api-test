import { test, expect } from '../fixtures';

test('GET-01 get all bookings returns a list of ids', async ({ bookingApi }) => {
  const response = await bookingApi.getBookingIds();
  expect(response.status()).toBe(200);

  const body = await response.json();
  expect(body.length).toBeGreaterThan(0);
  for (const item of body) {
    expect(typeof item.bookingid).toBe('number');
  }
});

test('GET-02 filter by name includes our booking', async ({ bookingApi, booking }) => {
  const response = await bookingApi.getBookingIds({
    firstname: booking.data.firstname,
    lastname: booking.data.lastname,
  });
  expect(response.status()).toBe(200);

  const ids = (await response.json()).map((item: any) => item.bookingid);
  expect(ids).toContain(booking.id);
});

test('GET-03 get booking by id returns the created data', async ({ bookingApi, booking }) => {
  const response = await bookingApi.getBooking(booking.id);
  expect(response.status()).toBe(200);
  expect(await response.json()).toEqual(booking.data);
});

test('GET-04 unknown id returns 404', async ({ bookingApi }) => {
  const response = await bookingApi.getBooking(999999999);
  expect(response.status()).toBe(404);
});

test('FLT-01 filter with no match returns an empty list', async ({ bookingApi }) => {
  const response = await bookingApi.getBookingIds({ firstname: 'NoSuchName_xyz987' });
  expect(response.status()).toBe(200);
  expect(await response.json()).toEqual([]);
});

test('HDR-01 response Content-Type is JSON', async ({ bookingApi, booking }) => {
  const response = await bookingApi.getBooking(booking.id);
  expect(response.headers()['content-type']).toContain('application/json');
});