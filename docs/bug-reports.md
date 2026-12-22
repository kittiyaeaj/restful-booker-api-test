# Bug reports

Found while exploring the API in Postman. Both have a test that checks the current behaviour, so CI shows when it changes.

Environment: https://restful-booker.herokuapp.com (public instance), December 2026

---

## VAL-07: Text in totalprice is saved as null

Severity: High
Test: `tests/api/booking-validation.spec.ts` › VAL-07

Steps
1. POST /booking with a valid body, but set `"totalprice": "abc"`

Expected
400 Bad Request. Nothing is saved.

Actual
200 OK. The booking is created and `totalprice` is `null` in the response.

Notes
The request looks successful to the caller, but the price is lost. Anything that bills or reports on bookings would get a booking without a price and no error. The validation only checks that the field exists, not its type.

---

## BL-01: Checkout before checkin is accepted

Severity: Medium
Test: `tests/api/booking-validation.spec.ts` › BL-01

Steps
1. POST /booking with a valid body, but set
   `"bookingdates": { "checkin": "2027-03-10", "checkout": "2027-03-05" }`

Expected
400 Bad Request. A stay can't end before it starts.

Actual
200 OK. The booking is saved with the dates as sent.

Notes
The API doesn't check the order of the dates.