import { test, expect } from '../fixtures';
import { requireEnv } from '../utils/env'

const USERNAME = requireEnv('RB_USERNAME');
const PASSWORD = requireEnv('RB_PASSWORD');
test('AUTH-01 valid credentials return a token', async ({ bookingApi }) => {
    const response = await bookingApi.createToken(USERNAME, PASSWORD);
    const body = await response.json();
    expect(response.status()).toBe(200);
    expect(body.token).toBeTruthy();
    expect(typeof body.token).toBe('string');


});
test('AUTH-02 invalid credentials return an error', async ({ bookingApi }) => {
    const response = await bookingApi.createToken(USERNAME, 'wrongpassword');
    const body = await response.json();
    expect(response.status()).toBe(200);
    expect(body.reason).toBe('Bad credentials');
    expect(body.token).toBeFalsy();
});
test('AUTH-03 Empty body returns an error', async ({ bookingApi }) => {
    const response = await bookingApi.createTokenWithBody({});
    const body = await response.json();
    expect(response.status()).toBe(200);
    expect(body.reason).toBe('Bad credentials');
    expect(body.token).toBeFalsy();
});