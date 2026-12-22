import { test, expect } from '../fixtures';
import { bookingData } from '../utils/test-data';

// VAL-01..06: ขาด field ที่บังคับทีละตัว
const missingFieldCases = [
  { id: 'VAL-01', field: 'firstname' },
  { id: 'VAL-02', field: 'lastname' },
  { id: 'VAL-03', field: 'totalprice' },
  { id: 'VAL-04', field: 'depositpaid' },
  { id: 'VAL-05', field: 'checkin' },
  { id: 'VAL-06', field: 'checkout' },
];

for (const { id, field } of missingFieldCases) {
  test(`${id} missing ${field} returns 500 and creates nothing`, async ({ bookingApi }) => {
    // ชื่อไม่ซ้ำใคร ใช้ค้นหาทีหลังว่ามี booking ถูกสร้างไหม
    const marker = `Missing_${field}_${Date.now()}`;
    const data: Record<string, any> = bookingData({ firstname: marker, lastname: marker });

    if (field === 'checkin' || field === 'checkout') {
      delete data.bookingdates[field];
    } else {
      delete data[field];
    }

    const response = await bookingApi.createBooking(data);
    expect(response.status()).toBe(500);

    // side effect: ต้องไม่มี booking ที่ชื่อนี้ถูกสร้างขึ้น
    const searchBy: Record<string, string> = field === 'firstname' ? { lastname: marker } : { firstname: marker };
    const search = await bookingApi.getBookingIds(searchBy);
    expect(await search.json()).toEqual([]);
  });
}

// Known bugs (ดู docs/bug-reports.md)
// เทสต์ 2 ตัวนี้เช็กพฤติกรรมของ bug ที่เป็นอยู่ตอนนี้
// ถ้า API ถูกแก้ หรือเปลี่ยนไปพังแบบอื่น เทสต์จะ fail ให้รู้ แล้วค่อยกลับมาแก้เทสต์
test('VAL-07 known bug: text totalprice is accepted and saved as null', {
  annotation: { type: 'known bug', description: 'Should return 400. See docs/bug-reports.md' },
}, async ({ bookingApi }) => {
  const response = await bookingApi.createBooking(bookingData({ totalprice: 'abc' }));
  expect(response.status()).toBe(200);

  const body = await response.json();
  expect(body.booking.totalprice).toBeNull();

  const saved = await bookingApi.getBooking(body.bookingid);
  expect((await saved.json()).totalprice).toBeNull();
});

test('BL-01 known bug: checkout before checkin is accepted', {
  annotation: { type: 'known bug', description: 'Should return 400. See docs/bug-reports.md' },
}, async ({ bookingApi }) => {
  const dates = { checkin: '2027-03-10', checkout: '2027-03-05' };
  const response = await bookingApi.createBooking(bookingData({ bookingdates: dates }));
  expect(response.status()).toBe(200);

  const body = await response.json();
  expect(body.booking.bookingdates).toEqual(dates);
  
  const saved = await bookingApi.getBooking(body.bookingid);
  expect((await saved.json()).bookingdates).toEqual(dates);
});