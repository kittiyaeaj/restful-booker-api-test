// โครงสร้างที่ response ต้องเป็น (JSON Schema)
const datePattern = '^\\d{4}-\\d{2}-\\d{2}$'; // YYYY-MM-DD

export const bookingSchema = {
  type: 'object',
  required: ['firstname', 'lastname', 'totalprice', 'depositpaid', 'bookingdates'],
  properties: {
    firstname: { type: 'string' },
    lastname: { type: 'string' },
    totalprice: { type: 'number' },
    depositpaid: { type: 'boolean' },
    bookingdates: {
      type: 'object',
      required: ['checkin', 'checkout'],
      properties: {
        checkin: { type: 'string', pattern: datePattern },
        checkout: { type: 'string', pattern: datePattern },
      },
    },
    additionalneeds: { type: 'string' },
  },
};

export const createdBookingSchema = {
  type: 'object',
  required: ['bookingid', 'booking'],
  properties: {
    bookingid: { type: 'number' },
    booking: bookingSchema,
  },
};