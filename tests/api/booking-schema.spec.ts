import Ajv from 'ajv';
import { test, expect } from '../fixtures';
import { bookingData } from '../utils/test-data';
import { bookingSchema, createdBookingSchema } from '../schemas/booking.schema';

const ajv = new Ajv({ allErrors: true });

test('SCH-01 GET booking response matches the schema', async ({ bookingApi, booking }) => {
  const response = await bookingApi.getBooking(booking.id);
  const body = await response.json();

  const validate = ajv.compile(bookingSchema);
  expect(validate(body), JSON.stringify(validate.errors)).toBe(true);
});

test('SCH-02 POST booking response matches the schema', async ({ bookingApi }) => {
  const response = await bookingApi.createBooking(bookingData());
  const body = await response.json();

  const validate = ajv.compile(createdBookingSchema);
  expect(validate(body), JSON.stringify(validate.errors)).toBe(true);
});