import { test as base, expect } from '@playwright/test';
import { BookingApi } from './clients/BookingApi';
import { bookingData } from './utils/test-data';
import { requireEnv } from './utils/env';

type CreatedBooking = {
  id: number;
  data: ReturnType<typeof bookingData>;
};

type Fixtures = {
  bookingApi: BookingApi;
  token: string;
  booking: CreatedBooking;
};

export const test = base.extend<Fixtures>({
  bookingApi: async ({ request }, use) => {
    await use(new BookingApi(request));
  },

  // ขอ token ใหม่ให้แต่ละเทสต์ที่ต้องใช้
  token: async ({ bookingApi }, use) => {
    const response = await bookingApi.createToken(requireEnv('RB_USERNAME'), requireEnv('RB_PASSWORD'));
    const body = await response.json();
    expect(body.token, 'Setup: could not get a token').toBeTruthy();
    await use(body.token);
  },

  // สร้าง booking ให้ก่อนเทสต์ แล้วลบทิ้งหลังเทสต์จบ
  booking: async ({ bookingApi, token }, use) => {
    const data = bookingData();
    const response = await bookingApi.createBooking(data);
    expect(response.status(), 'Setup: could not create a booking').toBe(200);
    const body = await response.json();

    await use({ id: body.bookingid, data });

    await bookingApi.deleteBooking(body.bookingid, token);
  },
});

export { expect };