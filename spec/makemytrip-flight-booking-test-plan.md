# MakeMyTrip — Flight Booking Test Plan

## Executive summary
This document provides a comprehensive test plan for the flight booking user journey on MakeMyTrip (https://www.makemytrip.com). It covers primary user flows (search -> select -> passenger details -> payment), edge cases, validations, accessibility, and error-handling scenarios. The plan is designed for manual testers and automation engineers and assumes each scenario is independent and can be run on a fresh browser state unless stated otherwise.

## Scope
- Cover domestic and international flight booking flows (one-way, round-trip, multi-city).
- Verify search, filter, fare selection, passenger data entry, add-ons (baggage/seat/meal), coupon/apply, payment page navigation and error handling up to payment gateway handoff.
- Validate account vs guest flow, session and UI elements, language/currency toggles, and basic accessibility checks.

## Assumptions / Starting State
- Always start with a fresh browser (clear cookies/localStorage) and no user logged in unless test specifies logged-in state.
- Testers have test cards or sandbox payment endpoints where applicable; do not complete a live payment in environments without test credentials.
- Network connectivity is available and stable. If flaky, note it in results.
- Time-sensitive offers may change; assert presence/format rather than exact amounts where appropriate.

## Environment / Test Data
- Browser: Chrome / Chromium (desktop resolution 1366x768). Also test responsive behavior in mobile width (375x812).
- Test accounts: Guest and 1-2 test accounts (email/phone) if login flows are needed.
- Test cards: Use sandbox test cards or a payment simulator. If gateway not available, validate UI fields up to redirect.

## Personas
- Guest user: arrives from organic search/landing page and books without signing in.
- Logged-in user: has saved profile details (name, frequent flyer, saved contact).
- Business user: books >9 passengers or corporate bookings (group flows where applicable).

## Primary user journeys (critical paths)
1. Book a one-way domestic flight as a guest.
2. Book a round-trip international flight as a logged-in user.
3. Book a multi-city itinerary (2+ legs).
4. Search + apply filters (non-stop, fare type) + select cheapest fare.
5. Proceed to payment and verify handoff to payment gateway.

---

## Test scenarios
For each scenario: starting state is Fresh browser unless noted.

### 1. Search flights — happy path (One-way domestic)
Assumption: Fresh browser, guest.
Steps:
1. Open https://www.makemytrip.com and select "Flights".
2. Choose "One Way".
3. In "From" enter a valid origin (e.g., DEL) and select suggestion "DEL, Delhi Airport India".
4. In "To" enter a valid destination (e.g., BLR) and select suggestion.
5. Select a departure date 7–14 days from today.
6. Open "Travellers & Class" and set 1 Adult, Economy.
7. Click "Search".

Expected results:
- Search results page loads within a reasonable timeout (e.g., < 10s in normal network).
- Results show list of available flights with fare, departure/arrival times, duration and airline.
- Sorting and filter options are visible (stops, departure time, airlines, price).

Success criteria: Results display and filters/sorting operate without JS errors.
Failure condition: Search fails or page shows a 4xx/5xx error or empty results for known routes (retest with different date).

### 2. Select flight + fare rules + proceed to booking
Assumption: From scenario 1, on results page.
Steps:
1. Pick the first non-stop flight.
2. Click on "View Fare Details" or equivalent and verify fare breakdown (base fare, taxes, baggage if displayed).
3. Choose a fare (e.g., "Regular") and click "Book" or "Continue".
4. On the review/summary screen, verify passenger count, flight summary, total price.

Expected results:
- Fare breakdown is displayed and legible.
- Price math equals sum of components.
- Clicking "Book" moves to passenger details/checkout stage.

Success criteria: Fare selection persists and booking flow advances.
Failure condition: Price mismatch, missing fare details, or UI prevents progressing.

### 3. Passenger details entry (single adult) — validations and error handling
Assumption: On passenger details page.
Steps:
1. Enter valid passenger name, date of birth (if required), gender.
2. Enter contact details (email and phone). Try invalid email (no @) and observe behavior.
3. Leave mandatory field blank and try to continue.
4. Enter invalid phone number (too short) and attempt to continue.

Expected results:
- Form validates inputs inline and on submit; errors show clear messages next to fields.
- Invalid email/phone prevents progressing; proper error text is presented.
- Mandatory fields are enforced.

Success criteria: Validation messages appear for invalid inputs and correct inputs pass.
Failure condition: Invalid inputs accepted or no helpful error messages shown.

### 4. Add-ons: baggage, seat selection, meal (if applicable)
Assumption: On add-ons or seat-selection step after passenger details.
Steps:
1. Choose to add an extra checked bag and note additional fee.
2. Choose a seat (if seat map available) and ensure seat number and fee populate booking summary.
3. Add a meal (where offered) and verify price addition.
4. Remove one add-on and verify price updates.

Expected results:
- Add-ons update the price in booking summary immediately.
- Add/remove operations are reflected in UI and total price calculation.

Success criteria: Price updates correctly and add-on choices persist to payment.
Failure condition: Add-ons not applied, wrong price calculations, or UI freezes.

### 5. Coupon / promo code application and validation
Assumption: On payment/summary page before payment.
Steps:
1. Apply a valid promo code (if available in test env).
2. Verify discount applied and new total.
3. Apply an expired/invalid code and verify error message.
4. Try stacking multiple coupons (if allowed) and verify rules.

Expected results:
- Valid coupon reduces payable amount and displays the discount breakdown.
- Invalid/expired coupon shows human-friendly error.
- Stacking behavior conforms to UI messaging (blocked or allowed).

Success criteria: Coupon logic is correct and errors are clear.
Failure condition: Incorrect discount, negative totals, or silent failures.

### 6. Payment page handoff (do not complete charge in live env)
Assumption: Payment gateway available in test/sandbox.
Steps:
1. From summary page, click "Proceed to Pay".
2. Verify payment options displayed (card, UPI, wallets, EMI, netbanking).
3. Choose one payment method (e.g., Card) and validate card input fields and validation.
4. Submit and verify redirect to payment gateway (or sandbox simulator) with correct amount and booking reference.

Expected results:
- Gateway receives request and shows correct amount and reference ID.
- If sandbox, simulate a success and/or failure to verify callback flows.

Success criteria: Handoff occurs and booking reference persists for callback.
Failure condition: Incorrect amount handed off, missing booking reference, or failure to redirect.

### 7. Session expiry / price change during checkout
Assumption: User moves slowly between steps.
Steps:
1. Start booking; on the summary page, wait > 10 minutes or simulate session expiry.
2. Attempt to continue; observe behavior when price or seat availability changed.

Expected results:
- App shows a clear message for out-of-sync price/seat and prompts to re-check or reprice.
- User can re-search or accept new price.

Success criteria: No silent failure; user informed and given action.
Failure condition: Silent price change or booking allowing to proceed with stale price.

### 8. Multi-city booking
Assumption: Select "Multi City" from home search.
Steps:
1. Enter leg 1 (DEL->BLR), leg 2 (BLR->MAA) with dates.
2. Search and verify results for both legs can be selected.
3. Book combined itinerary and verify combined price and rules.

Expected results:
- Multi-city results return combinable options for each leg.
- Fare rules and baggage for each leg are clearly indicated.

Success criteria: Multi-city booking completes to payment stage.
Failure condition: Incomplete leg results or wrong total price.

### 9. Round-trip international flow (passport/visa info validations)
Assumption: Round-trip international route selected.
Steps:
1. Search for an international round-trip route.
2. Select flights and proceed to passenger details.
3. Enter passport details (number, expiry country) and verify validation (expiry must be > 6 months unless rule states otherwise).

Expected results:
- Passport fields validate formats; booking blocks entries with expiring passports and shows guidance.

Success criteria: International booking enforces passport/visa related validations.
Failure condition: Missing/incorrect passport validation.

### 10. Logged-in user flow: saved passenger profiles and rewards
Assumption: User is logged in and has at least one saved profile and some rewards balance.
Steps:
1. Login with test account.
2. Search and select a flight.
3. On passenger details, select a saved traveler profile instead of entering details.
4. Apply available rewards/myCash and verify payable amount.

Expected results:
- Saved profile loads correctly; rewards apply and reduce payable amount.

Success criteria: Login state persists across pages and saved data pre-fills.
Failure condition: Saved data not present or rewards not applied.

### 11. Accessibility baseline checks
Assumption: Fresh browser.
Steps:
1. On the home page and on the search results page, run quick accessibility checks:
   - All form inputs have labels or aria-label.
   - Interactive elements are reachable via keyboard (Tab) and provide visible focus.
   - Alt text exists for meaningful images.
2. Validate that the main search form is usable with keyboard only.

Expected results:
- Search controls are keyboard-accessible, and common ARIA roles/labels exist.

Success criteria: No critical a11y blockers (e.g., unreachable required inputs).
Failure condition: Essential actions (search, select, continue) not operable via keyboard.

### 12. Error and negative scenarios
12.1 No results returned (blocked/invalid route/date)
Steps:
1. Search for an empty route or date with no flights.

Expected results:
- Helpful message shown with suggestions (change date, nearby airports) and CTA to contact support.

12.2 Payment declined flow
Steps:
1. Using sandbox, simulate a declined transaction and verify how booking is handled.

Expected results:
- Decline message is shown, booking not confirmed, retry option is available.

12.3 Unhandled JS error on page
Steps:
1. Monitor browser console for errors in each critical step.

Expected results:
- No uncaught errors that block main flows. If present, record stack trace and repro steps.

---

## Test data matrix (examples)
- Domestic one-way: DEL -> BLR, date +7 days, 1 Adult.
- Domestic round-trip: DEL <-> BOM, date range +30 days.
- International: BOM -> DXB, passport expiry > 6 months.
- Multi-city: DEL->BLR (D+10), BLR->MAA (D+14).

## Reporting / Acceptance Criteria
- A scenario is PASS when all steps' expected results are met.
- A scenario is FAIL if any failure condition occurs.
- Log defects with steps-to-reproduce, environment, screenshots, console logs, and network captures where helpful.
- For UI/regression: attach screenshots. For functional/API: attach network trace.

## Notes & next steps for automation
- Prioritize automating critical paths (scenarios 1,2,3,6) with Playwright tests.
- Build helper functions for: searchFlights(), selectFlight(index), fillPassengerDetails(profile), applyCoupon(), proceedToPayment().
- Use stubbed payment gateway or test credentials for payment flow.

---

End of test plan.
