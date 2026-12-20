import { defineConfig } from '@playwright/test';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(__dirname, '.env') });

export default defineConfig({
  testDir: './tests',
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  // เว็บสาธารณะที่ใช้ร่วมกัน รันทีละตัวพอ ไม่ยิงถี่เกินไป
  workers: 1,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: 'https://restful-booker.herokuapp.com',
    // ขอ response เป็น JSON เสมอ
    extraHTTPHeaders: { Accept: 'application/json' },
  },
});