import { test, expect } from '../fixtures';
import { bookingData } from '../utils/test-data';

test('CRT-01 valid booking data creates a new booking', async ({ bookingApi }) => {
  const data = bookingData();
  const response = await bookingApi.createBooking(data);
  expect(response.status()).toBe(200);

  const body = await response.json();
  expect(typeof body.bookingid).toBe('number');
  expect(body.booking).toEqual(data);

  const saved = await bookingApi.getBooking(body.bookingid);
  expect(await saved.json()).toEqual(data);
});

test('CRT-02 Create with empty body', async ({ bookingApi}) => {
    const data = bookingData();
    const response = await bookingApi.createBooking({});
    expect(response.status()).toBe(500);
});

test('CRT-03 firstname is trimmed', async ({ bookingApi }) => {
  const data = bookingData({ firstname: '  Kit  ' });
  const response = await bookingApi.createBooking(data);
  expect(response.status()).toBe(200);

  const body = await response.json();
  expect(body.booking.firstname).toBe('Kit');

  const saved = await bookingApi.getBooking(body.bookingid);
  expect((await saved.json()).firstname).toBe('Kit');
});

test('SEC-01 script in firstname is stored as plain text', async ({ bookingApi }) => {
  const data = bookingData({ firstname: '<script>alert("XSS")</script>' });
  const response = await bookingApi.createBooking(data);
  expect(response.status()).toBe(200);

  const body = await response.json();
  expect(body.booking.firstname).toBe(data.firstname);

  const saved = await bookingApi.getBooking(body.bookingid);
  expect((await saved.json()).firstname).toBe(data.firstname);
});

test('ERR-01 Malformed JSON', async ({ bookingApi}) => {
    const data = '{"firstname": "Kit", "lastname": "Tester"'; // missing closing }
     const response = await bookingApi.createBookingRaw(data);
    expect(response.status()).toBe(400);
    });
