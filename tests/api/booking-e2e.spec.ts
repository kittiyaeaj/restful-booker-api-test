import { test, expect } from '../fixtures';
import { bookingData } from '../utils/test-data';

test('E2E-01 full booking flow from login to delete', async ({ bookingApi, token }) => {
  const data = bookingData();
  let bookingId = 0;

  await test.step('create a booking', async () => {
    const response = await bookingApi.createBooking(data);
    expect(response.status()).toBe(200);
    bookingId = (await response.json()).bookingid;
  });

  await test.step('get the booking', async () => {
    const response = await bookingApi.getBooking(bookingId);
    expect(await response.json()).toEqual(data);
  });

  await test.step('change the first name with PATCH', async () => {
    const response = await bookingApi.partialUpdateBooking(bookingId, { firstname: 'Patched' }, token);
    expect(response.status()).toBe(200);
  });

  await test.step('get the booking again and see the change', async () => {
    const response = await bookingApi.getBooking(bookingId);
    expect(await response.json()).toEqual({ ...data, firstname: 'Patched' });
  });

  await test.step('delete the booking', async () => {
    const response = await bookingApi.deleteBooking(bookingId, token);
    expect(response.status()).toBe(201);
  });

  await test.step('booking is gone', async () => {
    const response = await bookingApi.getBooking(bookingId);
    expect(response.status()).toBe(404);
  });
});