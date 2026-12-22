import { APIRequestContext } from '@playwright/test';

export class BookingApi {
  constructor(private request: APIRequestContext) { }

  ping() {
    return this.request.get('/ping');
  }

  createToken(username: string, password: string) {
    return this.request.post('/auth', { data: { username, password } });
  }
  createTokenWithBody(data: object) {
    return this.request.post('/auth', { data });
  }

  createBooking(data: object) {
    return this.request.post('/booking', { data });
  }

  createBookingRaw(body: string) {
    return this.request.post('/booking', {
      data: body,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  getBookingIds(params?: Record<string, string>) {
    return this.request.get('/booking', { params });
  }

  getBooking(id: number) {
    return this.request.get(`/booking/${id}`);
  }

  updateBooking(id: number, data: object, token?: string) {
    return this.request.put(`/booking/${id}`, { data, headers: this.authHeader(token) });
  }

  updateBookingWithBasicAuth(id: number, data: object, username: string, password: string) {
    const encoded = Buffer.from(`${username}:${password}`).toString('base64');
    return this.request.put(`/booking/${id}`, { data, headers: { Authorization: `Basic ${encoded}` } });
  }

  partialUpdateBooking(id: number, data: object, token?: string) {
    return this.request.patch(`/booking/${id}`, { data, headers: this.authHeader(token) });
  }

  deleteBooking(id: number, token?: string) {
    return this.request.delete(`/booking/${id}`, { headers: this.authHeader(token) });
  }

  // มี token ก็แนบ Cookie ไม่มีก็ไม่แนบ (ใช้กับเคส "ไม่ส่ง token")
  private authHeader(token?: string): Record<string, string> {
    return token ? { Cookie: `token=${token}` } : {};
  }

}