// ข้อมูล booking ที่ถูกต้อง ใช้เป็นค่าเริ่มต้น
// ส่ง overrides มาเพื่อเปลี่ยนบาง field ได้ เช่น bookingData({ firstname: 'Kit' })
export function bookingData(overrides: object = {}) {
  return {
    firstname: 'Kittiya',
    lastname: 'Tester',
    totalprice: 1500,
    depositpaid: true,
    bookingdates: { checkin: '2027-01-10', checkout: '2027-01-12' },
    additionalneeds: 'Breakfast',
    ...overrides,
  };
}