# Playwright API Tests for FakeStoreAPI

Files created by automation:

- `Utility/apiClient.ts` — base URL and small helpers for API calls.
- `TestData/*.json` — sample payloads for products, carts, users, auth.
- `tests/products/products.spec.ts` — CRUD tests for products
- `tests/carts/carts.spec.ts` — CRUD tests for carts
- `tests/users/users.spec.ts` — CRUD tests for users
- `tests/auth/auth.spec.ts` — login tests

How to run tests and generate Allure report (PowerShell):

1. Install dependencies (if not installed). From project root:

```powershell
npm install
# If you want Allure, install reporter and allure commandline
npm i -D @playwright/test allure-playwright allure-commandline
npx playwright install
```

2. Run Playwright tests and save results for Allure:

```powershell
npx playwright test --reporter=list --output=playwright-report
# For Allure: use the allure-playwright reporter in playwright.config.ts or via CLI plugin
npx playwright test --reporter=line,allure-playwright
```

3. Generate and open Allure report (after running with allure-playwright):

```powershell
npx allure generate allure-results --clean -o allure-report
npx allure open allure-report
```

Notes:
- The FakeStoreAPI is a public demo API — some endpoints may not persist data, or behavior can vary. Tests are written to accept either 200/201 responses and to avoid failing on non-deterministic behavior.
- If your project requires TypeScript JSON imports, ensure `tsconfig.json` has `resolveJsonModule: true`.
