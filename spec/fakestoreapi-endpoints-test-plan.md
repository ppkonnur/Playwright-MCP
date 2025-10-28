# FakeStoreAPI — Endpoints Test Plan

## Executive summary
This document lists all public endpoints exposed in the FakeStoreAPI documentation (https://fakestoreapi.com/docs) and provides a test plan for each endpoint. The plan includes happy-path tests, negative tests, edge cases, input validation, response schema checks, performance/latency checks, and security considerations. Tests are written so they can be executed manually or converted into automated API tests (Playwright, Jest, Mocha, or Postman/Newman).

## Assumptions / Starting State
- Tests run against https://fakestoreapi.com (production-like public test API).
- No authentication needed for most read endpoints. For endpoints requiring auth (e.g., /auth/login or user-specific operations), use test credentials or mock tokens.
- Start each scenario with a clean test environment — independent test data where necessary.
- The API is public and returns deterministic sample data, but test expectations should allow for dynamic sample values (e.g., ids).

## Quality gates
- Validate HTTP status codes and response content-type.
- Validate response JSON schema (presence and types of expected fields).
- Validate error handling for invalid inputs (400), not found (404), and server errors (5xx).
- Check idempotency/side effects for POST/PUT/DELETE where applicable.

---

## Endpoints and test scenarios
For each endpoint below: include tests for happy path, invalid inputs, boundary values, concurrency (where relevant), and schema validation.

### Products (tag: Products)
Base: https://fakestoreapi.com/products

1) GET /products — Get all products
- Happy path:
  1. Send GET /products.
  2. Expect 200, Content-Type: application/json, body = array.
  3. Validate each item has fields: id (number), title (string), price (number), description (string), category (string), image (string).
- Negative/Edge:
  - If service returns empty array, ensure client handles gracefully.
- Performance:
  - Measure response time; expect < 2s in normal network.
- Security:
  - Ensure no PII is returned in product fields.

2) POST /products — Add a new product
- Happy path:
  1. POST valid JSON body { title, price, description, category, image }.
  2. Expect 201, Content-Type: application/json, returned object includes id and echoed fields.
- Validation:
  - Missing required fields => expect 400.
  - Invalid data types (price as string) => expect 400.
- Side effects:
  - Repeated POSTs should create distinct ids; consider cleanup if API persists data.

3) GET /products/{id} — Get single product
- Happy path:
  1. GET /products/1 (or an existing id).
  2. Expect 200 and object with required fields and matching id.
- Negative:
  - GET /products/999999 => expect 404 or 200 with empty; confirm documented behavior.
  - Invalid id type (e.g., non-integer) => expect 400.

4) PUT /products/{id} — Update a product
- Happy path:
  1. PUT /products/1 with valid payload; expect 200 and updated object.
- Validation:
  - Partial updates (missing fields) — confirm behavior (either allowed or 400).
  - Invalid id => expect 400/404.

5) DELETE /products/{id} — Delete a product
- Happy path:
  1. DELETE /products/{id} and expect 200 with deleted record or confirmation.
- Edge:
  - Deleting a non-existent id => expect 404 or documented response.
  - Re-delete (idempotency) => confirm behavior.

---

### Carts (tag: Carts)
Base: https://fakestoreapi.com/carts

1) GET /carts — Get all carts
- Happy path: GET /carts => 200 + array. Validate cart shape: id, userId, date (if present), products array with productId & quantity.
- Negative: empty list handling.

2) POST /carts — Add a new cart
- Happy path: POST with body { userId, date?, products: [{ productId, quantity }] } => expect 201 and cart echo with id.
- Validation:
  - Missing products or malformed products => 400.
  - quantity <= 0 => 400.

3) GET /carts/{id} — Get single cart
- Happy path: GET /carts/1 => 200 + cart object.
- Negative: invalid id => 400/404.

4) PUT /carts/{id} — Update a cart
- Happy path: PUT valid payload => 200 updated cart.
- Edge: updating products with invalid productId => 400.

5) DELETE /carts/{id} — Delete a cart
- Happy path: DELETE /carts/{id} => 200 confirmation.
- Edge: deleting missing id => 404.

---

### Users (tag: Users)
Base: https://fakestoreapi.com/users

1) GET /users — Get all users
- Happy path: GET => 200 + array. Validate fields: id, username, email, address (if present), name structure etc.

2) POST /users — Add a new user
- Happy path: POST { username, email, password, name?, address? } => 201 + created user.
- Validation: missing username/email/password => 400.
- Security: password must not be returned in plaintext in production APIs; in this fake API it may echo. Note in test report.

3) GET /users/{id} — Get single user
- Happy path: GET existing id => 200 + user object.
- Negative: invalid id => 404.

4) PUT /users/{id} — Update user
- Happy path: PUT valid payload => 200 + updated user.
- Validation: invalid fields => 400.

5) DELETE /users/{id} — Delete user
- Happy path: DELETE => 200 confirmation.
- Edge: re-deleting => 404.

---

### Auth (tag: Auth)
Base: https://fakestoreapi.com/auth

1) POST /auth/login — Login
- Happy path: POST { username, password } => 200 + { token }.
- Validation:
  - Wrong credentials => 401 Unauthorized (or documented response).
  - Missing fields => 400.
- Security:
  - Token format verification (JWT structure if used).
  - Ensure login does not leak user details in response.

---

## Cross-cutting tests
1) Schema validation: For each endpoint build JSON schema tests to assert response fields and types.
2) Rate limiting: Rapidly call endpoints (e.g., 50 requests/sec) to observe API throttling behavior.
3) Concurrency/atomicity: For endpoints that mutate state (POST/PUT/DELETE), run concurrent requests to the same resource and observe data integrity.
4) Swagger/OpenAPI validity: Download OpenAPI spec from /docs-data and validate using an OpenAPI linter.
5) CORS checks: Validate Access-Control-Allow-Origin and preflight on cross-origin requests.
6) Content-Type handling: Ensure server responds with correct content-type and handles requests with/without Content-Type headers.

---

## Test data examples
- Product create payload:
  {
    "title": "Test Product",
    "price": 9.99,
    "description": "A product for testing",
    "category": "test",
    "image": "https://example.com/image.png"
  }
- Cart create payload:
  {
    "userId": 1,
    "date": "2025-10-27",
    "products": [{ "productId": 1, "quantity": 2 }]
  }
- User create payload:
  {
    "username": "tester",
    "email": "tester@example.com",
    "password": "P@ssw0rd"
  }
- Auth login payload:
  { "username": "johnd","password": "m38rmF$" }

---

## Automation notes / Postman collection
- Prioritize automating: GET /products, POST /products, GET /products/{id}, POST /carts, POST /users, POST /auth/login.
- Use a test harness that can capture and assert response schemas (AJV for JSON schema assertions).
- For tests that mutate data, run cleanup steps or use disposable test accounts/resources.

## Reporting
- For each failed test capture: request (headers, body), response (status, headers, body), timestamps, and curl equivalent.
- Log reproducible steps and correlate with OpenAPI spec reference (path).

---

End of FakeStoreAPI endpoints test plan.
