# Swagger Petstore API Automation

API-only portfolio framework using **Playwright, TypeScript, and executable
Gherkin**. It covers the existing pet, store, and user operations on Swagger
Petstore v2 through reusable API clients, scenario-scoped fixtures, Faker data,
focused Zod checks, and Allure reports. No browser binaries are required.

Target: `https://petstore.swagger.io/v2/`.
[Swagger UI](https://petstore.swagger.io/) ·
[Official API contract](https://petstore.swagger.io/v2/swagger.json) ·
[Playwright-BDD documentation](https://vitalets.github.io/playwright-bdd/)

## Architecture

```text
src/
├── clients/                   # HTTP requests and response wrappers, no assertions
├── fixtures/api.fixture.ts    # BDD test, API clients, scenario state, owned-data cleanup
├── schemas/                   # Focused Zod response contracts
├── test-data/payload.factory.ts
└── utils/                     # Validated environment and redacted diagnostics
tests/
├── pet/
│   ├── post-pet.feature
│   ├── get-pet.feature
│   ├── put-pet.feature
│   └── delete-pet.feature
├── store/
│   ├── get-inventory.feature
│   ├── post-order.feature
│   ├── get-order.feature
│   └── delete-order.feature
├── user/
│   ├── post-user.feature
│   ├── get-user.feature
│   ├── put-user.feature
│   ├── delete-user.feature
│   ├── get-login.feature
│   └── get-logout.feature
├── steps/                     # Typed Given/When/Then bindings per domain
└── support/                   # Assertions, persistence polling, known-defect checks
.features-gen/                 # Ignored generated specs; never edit these directly
playwright.config.ts
.env.example
AGENTS.md
```

**One file per HTTP method + operation**, with positive and negative scenarios
together. For example, `tests/store/post-order.feature` generates
`.features-gen/store/post-order.feature.spec.js`. Inventory and order have separate
GET files because they are different operations. Setup, persistence verification,
and cleanup can call supporting methods without moving scenarios to another file.

Features describe behavior; TypeScript steps call injected clients and assertion
helpers. Playwright-BDD generates native Playwright tests, which retain fixtures,
parallel execution, polling, expected-failure annotations, and Allure reporting.
There is one execution path, with no duplicate handwritten spec suite.

| Area               | Tool                                                 |
| ------------------ | ---------------------------------------------------- |
| Runner / HTTP      | `@playwright/test` / `APIRequestContext`             |
| BDD                | `playwright-bdd`, Gherkin features, TypeScript steps |
| Language           | TypeScript strict                                    |
| Contracts / config | Zod, dotenv                                          |
| Test data          | `@faker-js/faker`                                    |
| Quality            | ESLint, Prettier                                     |
| Reports            | `allure-playwright`, Allure CLI                      |

Zod is retained for configuration and selected response checks. Business outcomes,
status codes, relevant headers, data integrity, and response duration are the main
assertions. Backend schema checks do not require duplicating every validation in
this consumer suite.

## Setup

Use **Node.js 24+** and npm. **Java 17+** is required for the Allure report tools.

```bash
npm install
cp .env.example .env                 # once; preserve an existing local .env
npm test                            # generate specs, then run API scenarios
npm run allure:generate
npm run report
```

Use `Copy-Item .env.example .env` in PowerShell. Use `npm ci` for reproducible
installation from the lockfile. Do not run `playwright install`.

## Run and select scenarios

```bash
npm test
npm run test:list                   # discover scenarios without API requests
npm run test:pet
npm run test:store
npm run test:user
npm run test:positive
npm run test:negative

# One operation: positive and negative cases in the same generated spec
npm test -- store/post-order

# Combine domain and classification
npm run test:store -- --grep @negative

# Explicit environment selection
npm run test:dev
npm run test:staging -- store/post-order
npm run test:production -- --grep @positive

# Generate first when calling Playwright directly
npm run bdd:generate
npx playwright test store/post-order
```

The only case classifications are `@positive` and `@negative`. Domain tags are
`@pet`, `@store`, and `@user`; `@contract-gap` identifies known defects. There are
no separate smoke, functional, or schema suites. Availability, lifecycle, and
representative contract checks live inside the endpoint scenarios.

```gherkin
@store
Feature: Delete an order
  @positive
  Scenario: Delete my order and verify it is gone
    Given a test-owned order exists
    When I delete my order
    Then the order deletion is acknowledged
    And my deleted order is no longer retrievable

  @negative
  Scenario: Deleting a nonexistent order returns not found
    When I delete a nonexistent order
    Then the missing order deletion returns not found
```

Quality checks:

```bash
npm run typecheck
npm run lint
npm run format:check
npm run format                      # format TypeScript, JSON, and Markdown
```

Feature syntax and missing step bindings are checked by `npm run bdd:generate`.
Generated specs are ignored by Git, ESLint, and Prettier.

## One environment file

Copy `.env.example` to `.env`. Only `dev`, `staging`, and `production` are valid;
`TEST_ENV` defaults to `dev`. All profiles target the same public Petstore demo
until an explicit base URL override selects a separate deployment.

```dotenv
TEST_ENV=dev
SLA_MS=2000
DEV_BASE_URL=https://petstore.swagger.io/v2/
DEV_API_KEY=special-key
DEV_AUTH_USERNAME=qa_petstore_dev
DEV_AUTH_PASSWORD=petstore-demo-password
STAGING_BASE_URL=https://petstore.swagger.io/v2/
PRODUCTION_BASE_URL=https://petstore.swagger.io/v2/
```

Precedence for each setting: **unprefixed shell/CI → selected-profile shell/CI →
selected-profile `.env` → shared `.env` → validated default**. Empty values remain
intentional; secrets never fall back to another profile. Shell `TEST_ENV` overrides
the `.env` selector. Separate `.env.dev` or `.env.production` files are not used.

| Setting                  | Default                            | Purpose                              |
| ------------------------ | ---------------------------------- | ------------------------------------ |
| `TEST_ENV`               | `dev`                              | Selected profile                     |
| `BASE_URL`               | `https://petstore.swagger.io/v2/`  | API root                             |
| `API_KEY`                | Empty; template uses `special-key` | Optional `api_key` header            |
| `AUTH_USERNAME`          | `qa_petstore`                      | Prefix for generated usernames       |
| `AUTH_PASSWORD`          | `petstore-demo-password`           | Demo-only password                   |
| `SLA_MS`                 | `2000`                             | Response duration limit              |
| `REQUEST_TIMEOUT_MS`     | `15000`                            | Per-request timeout                  |
| `CONSISTENCY_TIMEOUT_MS` | `10000`                            | Bounded persistence/deletion polling |
| `WORKERS`                | `1`                                | Parallel worker count                |

All settings except `TEST_ENV` support `DEV_`, `STAGING_`, and `PRODUCTION_`
prefixes. Real `.env` files and reports are untracked.

## Coverage and public-demo limitations

| Domain | Positive cases                                                                  | Negative inputs / conditions                                                   |
| ------ | ------------------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| Pet    | Create in three statuses; retrieve; update; delete; verify persistence/deletion | Invalid payload ID type, malformed path ID, missing GET/DELETE resource        |
| Store  | Inventory; create orders with varied quantity/completion; retrieve; delete      | Missing API key, invalid payload/path ID, missing GET/DELETE order             |
| User   | Create; retrieve contact details; update; delete; login/logout acknowledgements | Invalid payload ID type, missing user, nonexistent login, logout without login |

Inventory without an API key and logout without a prior login return 200 on the
public demo. These negative-input scenarios document missing security enforcement;
they do **not** prove authorization or session isolation. Do not invent 401/403
expectations for this demo. Credentials are dummy values; login transmits them in
query parameters. Custom diagnostics redact passwords and sensitive fields, and
user comparison diffs exclude passwords.

### Known contract gaps

Rejection assertions remain visible rather than accepting server errors as valid
input handling. On the exact public demo target, a known response must match its
status and specific error signature **before** `test.fail` is applied. A different
failure remains a real failure; custom hosts never receive this annotation. An
upstream fix surfaces as an unexpected pass. Cleanup failures also remain failures.

| Negative input                                   | Expected rejection                    | Known demo response              |
| ------------------------------------------------ | ------------------------------------- | -------------------------------- |
| Nonnumeric pet/order GET ID                      | 400                                   | 404 with `NumberFormatException` |
| Invalid ID type on POST pet                      | 405 (Swagger invalid input)           | 500, `something bad happened`    |
| Invalid ID type on PUT pet, POST order, PUT user | 400                                   | 500, `something bad happened`    |
| Invalid ID type on POST user                     | 400 (consumer validation expectation) | 500, `something bad happened`    |
| Nonexistent login credentials                    | 400                                   | 200, demo login acknowledgement  |

Swagger gives POST user only a default response; its 400 rejection here is an
explicit consumer expectation, not a documented Swagger guarantee.

Playwright counts expected failures as passed. Read `@contract-gap` annotations
and diagnostics before interpreting a green summary. The suite has **33 scenarios
across 14 generated specs**: 17 positive and 16 negative, including 8 known-defect
expectations. These are coverage counts, not a claim that the live service passes.

### Isolation and persistence

Every scenario (including each Examples row) has its own context, state, random
safe numeric IDs, and UUID usernames. Cleanup is registered before writes; orders
are removed before pets. Tests never write shared example IDs 1–10 or pre-existing
users. Cleanup accepts 200/404 and still runs after assertion failures.

Read-after-write and read-after-delete checks use bounded `expect.poll` without
static delays. Retries are disabled. Transient 404 or stale entity data can be
polled; transport errors and unexpected statuses fail immediately. The public
server can reset data or become unavailable independently of the framework.

Swagger describes order GET IDs 1–10; the demo accepts larger IDs. Tests use large
IDs to avoid overwriting shared samples. There is no order update endpoint.

## Allure reports

```bash
npm test
npm run allure:generate             # Java 17+, generates allure-reports/
npm run report                      # opens allure-reports/
```

| Directory         | Contents                                     |
| ----------------- | -------------------------------------------- |
| `allure-results/` | Raw scenario results, steps, and attachments |
| `allure-reports/` | Generated HTML                               |
| `test-results/`   | Playwright execution artifacts               |

Inspect durations, status, environment, BDD steps, known-defect annotations, and
`api-failure-diagnostics`. That attachment contains redacted requests/responses
for failed and expected-failure scenarios. HTML generation is a separate command,
so it can run after failed tests. The generator's `--clean` clears HTML only;
raw results accumulate unless cleared before a run.

## Repository setup

Repository-specific `.github` workflows and badges are intentionally absent.
Configure CI for the destination repository when needed, using Node-only tests,
Java 17 for Allure, and report publication even after failures.

[Development rules](AGENTS.md) · [Environment template](.env.example) ·
[Runner configuration](playwright.config.ts) · [API fixtures](src/fixtures/api.fixture.ts)
