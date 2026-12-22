# restful-booker-api-test

[![API Tests](https://github.com/kittiyaeaj/restful-booker-api-test/actions/workflows/api-tests.yml/badge.svg)](https://github.com/kittiyaeaj/restful-booker-api-test/actions/workflows/api-tests.yml)

API tests for [Restful-booker](https://restful-booker.herokuapp.com), a public practice API for hotel bookings.

I explored the API in Postman first (status codes, auth, how the data behaves), then wrote the tests with Playwright + TypeScript. No browser is used, only Playwright's request API.

## Test coverage

| Area | Cases | File |
|---|---|---|
| Health check | 1 | `tests/api/health.spec.ts` |
| Auth (token) | 3 | `tests/api/auth.spec.ts` |
| Create booking | 5 | `tests/api/booking-create.spec.ts` |
| Validation and business rules | 8 | `tests/api/booking-validation.spec.ts` |
| Read and filter | 6 | `tests/api/booking-read.spec.ts` |
| Update, delete, idempotency | 12 | `tests/api/booking-update.spec.ts` |
| Response schema | 2 | `tests/api/booking-schema.spec.ts` |
| End-to-end flow | 1 | `tests/api/booking-e2e.spec.ts` |

38 cases in total. Full list: [docs/test-cases.md](docs/test-cases.md)

## Bugs found

| ID | Summary | Severity |
|---|---|---|
| VAL-07 | Text in `totalprice` is accepted and saved as `null` | High |
| BL-01 | A booking with checkout before checkin is accepted | Medium |

Details: [docs/bug-reports.md](docs/bug-reports.md)

The two tests check what the API does now (200, and `totalprice` saved as `null`), and are tagged as known bugs in the report. If the API gets fixed, or starts failing in a different way, CI goes red and the test needs to be updated.

## Setup

Requires Node.js.

```bash
npm ci
cp .env.example .env
```

Fill in `.env`:

```
RB_USERNAME=
RB_PASSWORD=
```

## Run

```bash
npm test
npx playwright show-report
```

## CI

GitHub Actions runs the tests on pull requests to `main`, on push to `main`, every day at 08:00 (Bangkok time), and manually from the Actions tab. Credentials are stored as GitHub Secrets.

The tests live in their own repo, so the daily run is what catches changes on the API side.

## API behaviour to know

These are not how most APIs work, but the tests follow what this API actually returns.

- Wrong username or password returns `200` with `{ "reason": "Bad credentials" }`, not `401`. The tests check the body, not only the status.
- No token on PUT, PATCH or DELETE returns `403`, not `401`.
- Delete returns `201`.
- PATCH or DELETE on an id that doesn't exist returns `405`, while GET returns `404`.
- Missing fields on create return `500`, but on update return `400`.
- `GET /booking` returns every booking with no paging. In a quick k6 check it took about 4 seconds at p95.
- HTML in a text field is saved as it is. That's fine for an API, but whatever shows the data has to escape it.

## Not tested

- Sorting, pagination and roles. The API doesn't have them (there is only one admin user).
- Concurrency, rate limiting and performance. It's a shared public server, so I keep the load low. Performance is in a separate project with k6.

## Notes

- All requests go through `BookingApi` in `tests/clients`. Tests don't build URLs or headers themselves, so if an endpoint changes I fix it in one place.
- Tests that need an existing booking get it from a fixture, which deletes it after the test. Tests that check creating a booking leave it on the server, since the server resets its data every few minutes anyway. Tests don't depend on each other or on running order. Sharing a booking between tests broke easily when I tried it in Postman.
- Negative cases also check that nothing changed. For example, after a PUT without a token is rejected, the test reads the booking again and compares it with the original.
- VAL-01..06 (one missing field each) are generated from one list of fields, so each case still has its own name and result in the report.
- `workers: 1` because the server is shared with other people.

## Structure

```
tests/
  clients/     BookingApi, one method per endpoint
  fixtures.ts  bookingApi, token and booking fixtures
  schemas/     JSON schemas for the response checks
  utils/       test data and env helper
  api/         test files
```