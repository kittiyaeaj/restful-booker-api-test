import { test as base } from '@playwright/test';
import { BookingApi } from './clients/BookingApi';

type Fixtures = {
  bookingApi: BookingApi;
};

export const test = base.extend<Fixtures>({
  bookingApi: async ({ request }, use) => {
    await use(new BookingApi(request));
  },
});

export { expect } from '@playwright/test';