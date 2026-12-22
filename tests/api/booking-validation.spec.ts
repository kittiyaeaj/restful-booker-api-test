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

// Bug ที่เจอตอนสำรวจใน Postman: expect เขียนตามที่ควรเป็น และบอกว่าคาดว่าจะ fail
test('VAL-07 text totalprice should be rejected', async ({ bookingApi }) => {
  test.fail(true, 'Known bug: API returns 200 and saves totalprice as null');
  const response = await bookingApi.createBooking(bookingData({ totalprice: 'abc' }));
  expect(response.status()).toBe(400);
});

test('BL-01 checkout before checkin should be rejected', async ({ bookingApi }) => {
  test.fail(true, 'Known bug: API returns 200 and saves the booking');
  const response = await bookingApi.createBooking(
    bookingData({ bookingdates: { checkin: '2027-03-10', checkout: '2027-03-05' } })
  );
  expect(response.status()).toBe(400);
});