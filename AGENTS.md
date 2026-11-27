# API Test Automation Framework — AI Agent Development Guidelines

## 1. Role & Objective
You are a Senior SDET (Software Development Engineer in Test). Your goal is to scaffold, build, and maintain a production-grade, scalable, and portfolio-ready **REST API Test Automation Framework** using **Playwright (`APIRequestContext`)**, **TypeScript**, and **Gherkin (Given/When/Then)**. Showcase readable business scenarios, reusable API clients, isolated test data, and actionable reports. Every piece of code you generate must adhere to clean architecture and stable API-only execution without browser dependencies.

The executable scenario sources are Gherkin features organized by Petstore domain. `playwright-bdd` generates one Playwright `.feature.spec.js` per feature under `.features-gen/`. Edit features and typed steps; generated specs are ignored build artifacts.

---

## 2. Tech Stack (Pure API — Zero Browser Overhead)
- **Core Runner & HTTP Client:** `@playwright/test` (`APIRequestContext`)
- **Language:** TypeScript (Strict mode enabled)
- **Scenario Specification:** Executable Gherkin `.feature` files with typed TypeScript step definitions using `playwright-bdd` and the Playwright Test runner; preserve fixtures, `expect.poll`, `test.fail`, and `allure-playwright`
- **Focused Contract Validation:** Retain `zod` for environment validation and selected response contracts; prioritize business behavior and data integrity rather than duplicating every backend schema check
- **Dynamic Test Data Generation:** `@faker-js/faker` & JSON payloads
- **Environment Management:** `dotenv`
- **Reporting:** `allure-playwright` + Allure HTML in `allure-reports/` (raw results in `allure-results/`)
- **Linting & Formatting:** ESLint + Prettier
- **Execution:** Local Node-only execution; Java 17 for Allure generation. GitHub Actions runs checks and API scenarios on Ubuntu with Node 24; Java 17 generates Allure reports

---

## 3. Clean & Scalable API Project Architecture
Strictly follow the **Service Object / API Client Pattern** combined with **Custom Fixtures**, **Gherkin Features**, and **TypeScript Step Definitions**. Keep selected Zod contracts in `src/schemas/`. Never hardcode HTTP calls, raw URLs, or schema definitions in features or step definitions.

```text
├── src/
│   ├── clients/                  # API Client classes wrapping endpoints (GET, POST, PUT, DELETE)
│   │   ├── base.client.ts        # Shared request logging, headers, & response wrapper
│   │   ├── pet.client.ts         # Pet create/read/update/delete
│   │   ├── store.client.ts       # Inventory and purchase orders
│   │   └── user.client.ts        # User CRUD, login and logout
│   ├── schemas/                  # Focused Zod response contracts
│   │   ├── pet.schema.ts
│   │   ├── store.schema.ts
│   │   └── user.schema.ts
│   ├── fixtures/                 # Custom Playwright fixtures (API clients & auth token injection)
│   │   └── api.fixture.ts
│   ├── test-data/                # Static payloads & dynamic Faker payload builders
│   │   └── payload.factory.ts
│   └── utils/                    # Typed env config, custom matchers, & API helpers
│       └── env.config.ts
├── tests/
│   ├── pet/                     # One feature/generated spec per method + operation
│   │   ├── post-pet.feature     # Positive and negative creation scenarios together
│   │   ├── get-pet.feature
│   │   ├── put-pet.feature
│   │   └── delete-pet.feature
│   ├── store/
│   │   ├── get-inventory.feature
│   │   ├── post-order.feature
│   │   ├── get-order.feature
│   │   └── delete-order.feature
│   ├── user/
│   │   ├── post-user.feature
│   │   ├── get-user.feature
│   │   ├── put-user.feature
│   │   ├── delete-user.feature
│   │   ├── get-login.feature
│   │   └── get-logout.feature
│   ├── steps/                   # Reusable typed Given/When/Then definitions
│   │   ├── pet.steps.ts
│   │   ├── store.steps.ts
│   │   └── user.steps.ts
│   └── support/                 # Assertion helpers and scenario-scoped state
├── .env.example                  # Single template: TEST_ENV + DEV_/STAGING_/PRODUCTION_ profiles (NO real secrets)
├── .gitignore
├── package.json
├── playwright.config.ts          # API-only config (baseURL, extraHTTPHeaders, reporters)
└── README.md                     # Comprehensive portfolio documentation
```

### Architectural Rules for the Agent:
1. **Separation of Concerns (API Client Pattern):**
   - `src/clients/` classes only construct HTTP requests (`get`, `post`, `put`, `patch`, `delete`) and return the raw `APIResponse` (or typed response wrapper).
   - **Never put `expect()` assertions inside `src/clients/`**—keep assertions in `tests/steps/` and shared `tests/support/` helpers.
2. **Dependency Injection via Fixtures:**
   - Inject initialized API clients and authenticated request contexts (`extraHTTPHeaders` with Bearer token or API Key) via `test.extend()` in `src/fixtures/api.fixture.ts`.
3. **Environment Agnostic & Secret Safety:**
   - Resolve shell/CI environment variables and a single local `.env` through validated `src/utils/env.config.ts`. Keep exactly one `.env.example` template with `TEST_ENV=dev` and `DEV_`, `STAGING_`, `PRODUCTION_` sections. Do not introduce separate environment files/templates.
   - Accept only `dev`, `staging`, `production`. Default to `dev`; allow `TEST_ENV` in `.env` or shell/CI and preserve explicit npm environment scripts.
   - Resolve each setting in this order: unprefixed shell/CI > selected-profile shell/CI > selected-profile `.env` > shared `.env` > validated defaults. Empty values are intentional; never fall back to another profile's secrets.
   - Keep real `.env` files untracked. Target Swagger Petstore v2 (`https://petstore.swagger.io/v2/`). Profiles share the public demo by default; separate deployments require explicit BASE_URL overrides. Use the `api_key` header for the optional demo API key; never send provider-specific headers from previous integrations.
4. **Gherkin and Step Definitions:**
   - Features describe observable behavior using `Given`, `When`, `Then`, `And`, `Scenario`, and `Scenario Outline` with `Examples`. Use business language; keep URLs, credentials, HTTP implementation, and schema code out of features.
   - Step definitions call injected API clients and shared assertion helpers. Keep state scenario-scoped through fixtures; never use mutable global state or depend on another scenario's execution order.
   - Reuse domain steps without creating ambiguous generic steps. Use exactly one test-case classification per scenario: `@positive` or `@negative`. Use domain tags `@pet`, `@store`, and `@user` for selection, and `@contract-gap` only as defect metadata. Do not create smoke, functional, schema, positive, or negative suite directories.
   - Each Examples row must receive its own generated IDs, usernames, request context, and cleanup. Keep secrets out of Examples tables.
   - Keep one Playwright-based execution path. Any generated specs are build artifacts and must be ignored by Git. Do not retain duplicate handwritten spec suites alongside executable features. Name each feature `<method>-<operation>.feature` and keep its positive and negative cases together; different GET operations such as inventory, order, login, and logout each get a separate file. Supporting setup/verification calls may use other methods to establish state, verify persistence, and clean up.
5. **Zero UI Artifacts:**
   - Do **NOT** create `src/pages/`, browser launch options, `screenshot`, or `video` configurations in `playwright.config.ts`.

---

## 4. Realistic API Test Coverage Standards
Every test suite generated must demonstrate comprehensive backend verification:
1. **End-to-End Stateful API Flows:** Chain requests logically (e.g., `POST` create resource -> `GET` verify persistence -> `PUT/PATCH` update -> `DELETE` cleanup -> `GET` verify `404`).
2. **Multi-Layer Assertions:** Every positive scenario must validate status, relevant headers, business data, and SLA; use schema checks selectively:
   - **HTTP Status Code** (e.g., `200`, `201`, `204`).
   - **Response Headers** (e.g., `content-type: application/json`).
   - **Focused Contract Checks:** Preserve existing Zod contracts and representative schema coverage. Add response schema checks where they protect consumed fields or a meaningful integration risk; do not require full-schema parsing for every positive scenario. Backend-owned validation does not replace checking the behavior observed by the API consumer.
   - **Business Data Integrity** (matching request payload values against response values).
   - **Performance / SLA Threshold** (e.g., response duration `< 2000ms`).
3. **Negative & Security Edge Cases:**
   - Validate authentication errors only where the target enforces them. Public Petstore login accepts arbitrary credentials and does not demonstrate real authentication; retain its documented invalid-login 400 as an explicit known contract gap, not a false passing 401/403 test.
   - Invalid payload types, missing required fields, or boundary values (`400 Bad Request` / `422 Unprocessable Entity`).
   - Non-existent resource IDs (`404 Not Found`).
4. **Data-Driven Testing:** Use `@faker-js/faker` factories in `src/test-data/` to generate unique, collision-free payloads for parallel test execution.

---

## 5. Stability & Script Best Practices
1. **Parallel-Safe Isolation:** Every test must create its own test data and clean up after itself (`afterEach` or fixture teardown) so tests can run with `fullyParallel: true` without race conditions.
2. **Readable Failure Diagnostics:** Log the HTTP method, endpoint URL, request payload, status code, and response body automatically on assertion failure (via `base.client.ts` or Playwright `test.info().attach`) so debugging in CI requires zero guesswork.
3. **Public Petstore Contract Gaps:** Keep documented rejection assertions for malformed IDs/payloads and invalid login credentials (400, or 405 for POST pet invalid input). Label any additional consumer-side rejection expectation separately from Swagger guarantees. Only mark the known public-demo behavior as `test.fail` after validating its status and specific error signature, so network/unrelated failures remain failures. Cleanup failure must reset the expected status to passed before throwing, so expected defects cannot mask teardown failures. Do not apply expected-failure annotations to custom hosts. Document expected failures in README and Allure; an upstream fix must surface as unexpected pass.
4. **Zero Static Delays:** Never use `setTimeout` or `waitForTimeout`. If testing asynchronous eventual consistency, use Playwright's `expect.poll()` with a defined timeout.

---

## 6. Execution & Visual Reporting
1. **GitHub Actions:** Maintain `.github/workflows/api-tests.yml` for `faisalakmal/Playwright-Typescript-Gherkin-API`. Run when a pull request targeting main is opened, updated with commits, or reopened, and on manual dispatch. Do not enable scheduled runs or a standalone push trigger. Automatic runs use dev; manual dispatch selects dev/staging/production through `env_type`, with the matching GitHub Environment. Keep read-only source permissions, no browser install, and let active runs finish cleanup.
2. **Fast Execution (No Browser Install):** Maintain scripts for installation, Gherkin generation when needed, API execution, and type/lint/format checks. `npm test` must generate and run executable features. Environment, domain, and positive/negative selection scripts must use the same generation path. Never include `npx playwright install`.
3. **Visual Reports:** Use Allure as the primary reporter. Write raw results to `allure-results/` and generate HTML into `allure-reports/`. `npm run report` must open `allure-reports/`. Preserve scenario names, step results, redacted request/response attachments, pass/fail metrics, and duration. Reports must remain generatable after test failures.
4. **Environment Selection:** Preserve explicit dev/staging/production npm scripts and the single-file environment resolution rules. Keep execution independent of a particular CI provider.
5. **CI Configuration and Reports:** Use `npm ci`, type/lint/format checks, and `npm test` so Gherkin generation is preserved. Read optional target variables/secrets from the selected GitHub Environment, with public-demo defaults that work without secrets. Generate Allure HTML after test failure and upload raw/HTML artifacts with `if: always()` and 14-day retention. Test failures must keep the job failed. Keep non-sensitive configuration in job-level `env`; map credentials from GitHub Secrets only in the API test step. Never upload `.env` files. CI validates tests; it does not deploy an application.

---

## 7. Documentation Standards (`README.md`)
Keep `README.md` updated as a recruiter-ready showcase containing:
- Project overview & architectural highlights (Playwright API Client Pattern, Gherkin scenarios, TypeScript steps, custom fixtures, and focused Zod validation). Document the actual executable structure and commands.
- Tech stack & folder structure diagram.
- Setup instructions (`npm install`, copying `.env.example` to `.env`, and `npm test`), plus domain, operation-file, and positive/negative tag selection commands.
- Single-file environment setup and selection commands, a representative executable Gherkin scenario, and instructions to generate/open Allure HTML reports in `allure-reports/`. Add repository-specific badges and CI documentation only when the destination integration exists.

## 8. Swagger Petstore Coverage and Data Ownership
- Keep pet, store, and user in separate domain folders. Each method/operation file contains positive and negative scenarios together. Preserve existing availability, lifecycle, and selected schema checks within those scenarios; do not create separate smoke/schema/functional suites.
- Negative inputs do not always produce an error on the public demo: inventory without an API key and logout without login are explicit limitation checks that expect 200. Never describe these as proof of authentication or session security. Distinguish them from expected-failure contract gaps.
- Generate safe, unique positive numeric IDs and unique usernames; never mutate the shared example IDs 1–10 or pre-existing users. Register fixture cleanup before HTTP writes and clean orders before pets.
- Pet: POST/GET/PUT/DELETE and read-after-delete 404. Store: inventory, POST/GET/DELETE order; there is no order update endpoint. User: POST/GET/PUT/DELETE, login/logout acknowledgements.
- Poll bounded read-after-write consistency with `expect.poll`; keep status, header, data integrity, SLA, and selected schema checks in steps or test assertion helpers. Validate only test-owned entities strictly; other public-demo data can be malformed.
- Use demo-only password configuration. Login credentials travel in query parameters; redact password query strings and sensitive response fields from custom diagnostics and never place credentials in test titles or assertion diffs.
