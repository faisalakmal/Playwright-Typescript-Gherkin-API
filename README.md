<div align="center">

# 🐾 Swagger Petstore API Automation

**Pet · Store · User**<br>
REST API testing with Playwright, TypeScript, Gherkin, and Allure.

[![API CI](https://github.com/faisalakmal/Playwright-Typescript-Gherkin-API/actions/workflows/api-tests.yml/badge.svg)](https://github.com/faisalakmal/Playwright-Typescript-Gherkin-API/actions/workflows/api-tests.yml)
![Node.js](https://img.shields.io/badge/Node.js-24%2B-339933?logo=nodedotjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-Strict-3178C6?logo=typescript&logoColor=white)
![Playwright](https://img.shields.io/badge/Playwright-API%20Only-2EAD33)
![Gherkin](https://img.shields.io/badge/Gherkin-Executable%20BDD-23D96C?logo=cucumber&logoColor=white)
![Zod](https://img.shields.io/badge/Zod-Focused%20Validation-3E67B1?logo=zod&logoColor=white)
![Allure](https://img.shields.io/badge/Allure-Reports-E84D31)

[Overview](#overview) · [Install](#install) · [Run Tests](#run-tests) · [Environment](#environment) · [Coverage](#coverage) · [Allure Reports](#reports) · [CI/CD](#ci-cd)

</div>

---

<a id="overview"></a>

## 🎯 Overview

API-only portfolio framework using **Playwright, TypeScript, and executable
Gherkin**. It covers the existing pet, store, and user operations on Swagger
Petstore v2 through reusable API clients, scenario-scoped fixtures, Faker data,
focused Zod checks, and Allure reports. No browser binaries are required.

Target: `https://petstore.swagger.io/v2/`.
[Swagger UI](https://petstore.swagger.io/) ·
[Official API contract](https://petstore.swagger.io/v2/swagger.json) ·
[Playwright-BDD documentation](https://vitalets.github.io/playwright-bdd/)

### ✨ Highlights

| Feature                   | Benefit                                                                |
| ------------------------- | ---------------------------------------------------------------------- |
| 🥒 Executable Gherkin     | Readable Given/When/Then scenarios bound to TypeScript steps           |
| 🧩 Service Object Pattern | Centralized HTTP requests in domain API clients                        |
| 🗂️ Endpoint organization  | One method/operation file with positive and negative cases together    |
| 🧪 Custom fixtures        | Scenario-scoped state, unique data, and automatic cleanup              |
| 📐 Focused Zod checks     | Validate configuration and selected response contracts                 |
| 🌍 Multiple environments  | Dev, staging, and production in one `.env` file                        |
| ⚡ API-only execution     | No browser binaries required                                           |
| 📊 Allure diagnostics     | BDD steps, status, duration, and redacted request/response attachments |

> **Reading test results:** the suite contains **33 scenarios across 14 generated
> specs**: **17 positive** and **16 negative**, including **8 expected failures**
> for known public-demo defects. Expected failures count as passed; review the
> [known contract gaps](#contract-gaps) before interpreting a green summary.
> These figures describe coverage, not a live service status check.

### 🛠️ Tech stack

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

## 🗂️ Project structure

```text
.github/workflows/api-tests.yml # GitHub Actions quality checks, API tests, and reports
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

<a id="install"></a>

## 📦 How to install

### Prerequisites

| Tool    | Version               | Purpose                                               |
| ------- | --------------------- | ----------------------------------------------------- |
| Node.js | 24+                   | Run Playwright, BDD generation, and development tools |
| npm     | Included with Node.js | Install dependencies and run scripts                  |
| Java    | 17+                   | Generate and open Allure HTML reports                 |

Check your installation:

```bash
node --version
npm --version
java -version
```

### Quick start

Open a terminal in the project root, then run:

```bash
# 1. Install dependencies
npm install

# 2. Create local configuration once; preserve an existing .env
cp .env.example .env

# 3. Generate specs and run API scenarios; defaults to dev
npm test

# 4. Generate the Allure HTML report
npm run allure:generate

# 5. Open the report
npm run report
```

Use `Copy-Item .env.example .env` in PowerShell. Use `npm ci` for reproducible
installation from the lockfile. Do not run `playwright install`.

<a id="run-tests"></a>

## 🚀 How to run

### Choose a domain or test category

| Scope                                      | Command                 |
| ------------------------------------------ | ----------------------- |
| All API scenarios                          | `npm test`              |
| Pet operations                             | `npm run test:pet`      |
| Store operations                           | `npm run test:store`    |
| User operations                            | `npm run test:user`     |
| Positive scenarios                         | `npm run test:positive` |
| Negative scenarios and known contract gaps | `npm run test:negative` |
| List scenarios without API requests        | `npm run test:list`     |

### Choose an environment or a single operation

```bash
# One operation: positive and negative cases in the same generated spec
npm test -- store/post-order

# Combine domain and classification
npm run test:store -- --grep @negative

# Explicit environment selection
npm run test:dev
npm run test:staging
npm run test:production

# Combine an environment with an operation or category
npm run test:staging -- store/post-order
npm run test:production -- --grep @positive

# Generate first when calling Playwright directly
npm run bdd:generate
npx playwright test store/post-order
```

### 🥒 Executable Gherkin scenarios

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

### Quality checks

```bash
npm run typecheck
npm run lint
npm run format:check
npm run format                      # format TypeScript, JSON, and Markdown
```

Feature syntax and missing step bindings are checked by `npm run bdd:generate`.
Generated specs are ignored by Git, ESLint, and Prettier.

<a id="environment"></a>

## 🌍 One environment file for all profiles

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

<a id="coverage"></a>

## 🧪 Positive and negative coverage

| Domain | Positive cases                                                                  | Negative inputs / conditions                                                   |
| ------ | ------------------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| Pet    | Create in three statuses; retrieve; update; delete; verify persistence/deletion | Invalid payload ID type, malformed path ID, missing GET/DELETE resource        |
| Store  | Inventory; create orders with varied quantity/completion; retrieve; delete      | Missing API key, invalid payload/path ID, missing GET/DELETE order             |
| User   | Create; retrieve contact details; update; delete; login/logout acknowledgements | Invalid payload ID type, missing user, nonexistent login, logout without login |

### 🔑 Credentials and authentication limitations

Inventory without an API key and logout without a prior login return 200 on the
public demo. These negative-input scenarios document missing security enforcement;
they do **not** prove authorization or session isolation. Do not invent 401/403
expectations for this demo. Credentials are dummy values; login transmits them in
query parameters. Custom diagnostics redact passwords and sensitive fields, and
user comparison diffs exclude passwords.

<a id="contract-gaps"></a>

### 🔎 Known contract gaps in the public demo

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

### 🧹 Isolation and stability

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

<a id="reports"></a>

## 📊 How to generate & open Allure reports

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

<a id="ci-cd"></a>

## 🤖 CI/CD — GitHub Actions

**CI (Continuous Integration)** automatically checks each change on a GitHub-hosted
Ubuntu runner. This workflow installs dependencies, checks TypeScript/lint/format,
generates Gherkin specs, runs API scenarios, and saves Allure reports. Node 24
runs the tests without browsers; Java 17 is used for report generation.

**CD (Continuous Delivery/Deployment)** would deliver or deploy an application.
This repository is a test framework, so the workflow currently provides CI and
report artifacts. It does not deploy an application.

### When it runs

| Trigger                       | Target                          | Purpose                |
| ----------------------------- | ------------------------------- | ---------------------- |
| Pull request targeting `main` | dev                             | Check proposed changes |
| Manual **Run workflow**       | Selected dev/staging/production | Run on demand          |

Automatic runs start when a pull request targeting `main` is opened, receives
new commits, or is reopened. Scheduled runs and standalone push triggers are
disabled. **Run workflow** remains available for manual execution. A failed test
keeps CI failed even when its report is generated successfully. Known public-demo expected failures remain documented
in [contract gaps](#contract-gaps); a green check does not mean those defects are fixed.

### Minimum setup: the public Petstore demo

**No secrets, `.env` upload, or server setup is required.** The workflow supplies
public-demo defaults. GitHub Actions is the machine that executes the same
commands used locally; it does not read the `.env` on your laptop.

1. Open the repository's **Actions** tab and select **API CI**.
2. If GitHub asks you to enable Actions, enable it for this repository.
3. Choose **Run workflow**, keep `env_type` as `dev`, then run it.
4. Open the run and expand **Quality and API tests** to view each step.
5. After completion, download the artifacts at the bottom of the run page.

The workflow must be committed to the default branch before **Run workflow** is
available. The corresponding `dev`, `staging`, or `production` GitHub Environment
is created automatically if it does not exist, without custom variables or secrets.

### Creating this workflow in another repository

Open **Actions → New workflow → set up a workflow yourself**. Name the file
`.github/workflows/api-tests.yml`, paste the YAML from this repository, then
commit it. A Node.js template is optional; the supplied YAML already includes
the project-specific generation, tests, Java, and Allure artifact steps.

This repository already has **API CI**, so use that existing workflow rather than
creating a duplicate. A copied workflow also needs this framework's source,
`package.json`, and lockfile in the destination repository. Review its branch
filter and optional environment configuration for that repository.

### Optional setup: different URLs or demo credentials

Local profiles live in `.env`; CI profiles live in **Settings → Environments**.
Create or open `dev`, `staging`, and `production`, then set the following values
inside the appropriate environment. Use the same setting names in each environment;
the selected environment supplies the values, so `DEV_`/`STAGING_` prefixes are not
needed in GitHub.

| Kind     | Name                     | Default when unset                | Purpose                             |
| -------- | ------------------------ | --------------------------------- | ----------------------------------- |
| Variable | `BASE_URL`               | `https://petstore.swagger.io/v2/` | API deployment to test              |
| Variable | `AUTH_USERNAME`          | `qa_petstore_ci`                  | Prefix for generated test users     |
| Variable | `SLA_MS`                 | `2000`                            | Response duration threshold         |
| Variable | `REQUEST_TIMEOUT_MS`     | `15000`                           | Per-request timeout                 |
| Variable | `CONSISTENCY_TIMEOUT_MS` | `10000`                           | Persistence/deletion polling limit  |
| Secret   | `PETSTORE_API_KEY`       | Empty                             | Optional demo `api_key` header      |
| Secret   | `PETSTORE_AUTH_PASSWORD` | `petstore-demo-password`          | Dummy password for test-owned users |

**Variables** hold ordinary configuration; **Secrets** hold sensitive values.
Use demo-only passwords because Petstore login transmits them in query parameters.
Missing or empty GitHub settings use the workflow defaults above. `WORKERS=1`
keeps the public demo workload modest. Fork pull requests do not receive the
repository's secrets and can still use the public-demo defaults.

All three environments target the public demo until `BASE_URL` is changed.
Selecting `production` does not deploy anything: it runs scenarios that create,
update, and delete test-owned data against the configured target.

### How YAML environment values reach the tests

The workflow uses job-level `env` for shared, non-sensitive settings and step-level
`env` for credentials needed by the API test command. For example:

```yaml
# Inside jobs.api-tests:
environment: ${{ inputs.env_type || 'dev' }}
env:
  TEST_ENV: ${{ inputs.env_type || 'dev' }}
  BASE_URL: ${{ vars.BASE_URL || 'https://petstore.swagger.io/v2/' }}
  WORKERS: '1'
```

| Expression                       | Value source                                                                                                     |
| -------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| `inputs.env_type`                | The environment selected in manual **Run workflow**                                                              |
| `vars.BASE_URL`                  | The GitHub configuration variable for the selected environment, or an inherited repository/organization variable |
| `secrets.PETSTORE_API_KEY`       | A GitHub Secret, mapped to `API_KEY` only in the API test step                                                   |
| `secrets.PETSTORE_AUTH_PASSWORD` | A GitHub Secret, mapped to `AUTH_PASSWORD` only in the API test step                                             |
| `                                |                                                                                                                  | 'dev'` | A fallback when the input is missing or empty |
| `WORKERS: '1'`                   | A fixed value written directly in YAML                                                                           |

`environment:` selects GitHub's named configuration/protection context; `env:`
provides operating-system variables to commands. They serve different purposes.
The test process reads these values through `process.env`, then the existing
`src/utils/env.config.ts` validates them. No `.env` is generated, uploaded, or
copied from your laptop. Secrets are not mapped into the install, lint, formatting,
or report-generation steps.

For example, select `staging` manually and define `BASE_URL` under
**Settings → Environments → staging → Environment variables**. The test process
receives `TEST_ENV=staging` and that URL. If no URL is configured, it uses the public
Petstore default. PR runs select `dev` automatically.

### Reports and interpreting failures

| Artifact                                    | Contents                                      |
| ------------------------------------------- | --------------------------------------------- |
| `allure-html-<environment>-<run number>`    | Generated HTML report                         |
| `allure-results-<environment>-<run number>` | Raw Allure results and Playwright diagnostics |

Artifacts are retained for **14 days** and uploaded even after test failure when
their files exist. If installation or a quality check fails before scenarios run,
there may be no report yet; inspect the failed step's logs first.

To open a downloaded HTML artifact, extract it and serve its directory locally:

```bash
npx allure open /path/to/extracted/allure-html
```

Use the extracted directory containing `index.html`. GitHub stores the report as
a downloadable artifact; it is not a public report website. No GitHub Pages
configuration is required.

For a first failure, read the earliest failed step. A TypeScript/lint/format error
points to code quality; a test failure requires checking the scenario and
`api-failure-diagnostics`. A report-generation error is separate from the API result.

### Optional pull request protection

After a successful run, you can configure a branch rule for `main` under
**Settings → Rules → Rulesets** and require **Quality and API tests** to pass
before merging. This is optional and is not enabled by the workflow itself.

[Workflow source](.github/workflows/api-tests.yml) ·
[GitHub environment setup](https://docs.github.com/en/actions/how-tos/deploy/configure-and-manage-deployments/manage-environments) ·
[Downloading artifacts](https://docs.github.com/en/actions/how-tos/manage-workflow-runs/download-workflow-artifacts)

<a id="troubleshooting"></a>

## 🧰 Troubleshooting

<details>
<summary><strong>☕ Allure fails because Java is unavailable</strong></summary>

Ensure Java 17+ is installed and `java -version` works in the same terminal.
Check `JAVA_HOME` if Java is not detected. API scenarios can run without Java;
the Allure report tools require it.

</details>

<details>
<summary><strong>🥒 A Gherkin step is missing or a generated spec is outdated</strong></summary>

Run `npm run bdd:generate` to validate feature syntax and resolve step bindings.
Edit the `.feature` file or its TypeScript definition in `tests/steps/`, then
regenerate. Generated files in `.features-gen/` are build artifacts. `npm test`
and the environment/domain scripts regenerate them before execution.

</details>

<details>
<summary><strong>📁 The report is empty or includes previous runs</strong></summary>

Run scenarios before `npm run allure:generate`. For a report covering one run,
clear the generated `allure-results/` directory before executing the selected
scenarios. The generator's `--clean` clears HTML output, not raw results.
Use `npm run test:list` for discovery without adding Allure execution results.

</details>

<details>
<summary><strong>🌍 Tests use an unexpected environment</strong></summary>

Check shell variables and `TEST_ENV` in `.env`; shell values take precedence.
Use `npm run test:dev`, `npm run test:staging`, or `npm run test:production` to
select a profile explicitly. Inspect Allure environment metadata and the
selected profile's `BASE_URL`. All profiles share the public demo by default.

</details>

<details>
<summary><strong>🔎 A scenario is marked ✘, but the runner summary says passed</strong></summary>

Scenarios tagged `@contract-gap` retain rejection assertions for verified
public-demo defects and use `test.fail` after checking the known response.
See [known contract gaps](#contract-gaps). Unrelated failures and cleanup errors
remain failures; an upstream fix becomes an unexpected pass.

</details>

<details>
<summary><strong>⏱️ Requests time out, resources disappear, or SLA assertions fail</strong></summary>

Inspect the `api-failure-diagnostics` attachment, target URL, and Petstore
availability. The demo shares state with other users and can reset data.
Distinguish HTTP timeouts, consistency polling limits, and SLA assertions;
do not raise all thresholds to hide a regression.

</details>

## 📚 Project references

- [CI workflow](.github/workflows/api-tests.yml) — automatic checks, manual environment selection, and Allure artifacts.
- [Environment template](.env.example) — one file for dev, staging, and production.
- [Playwright config](playwright.config.ts) — BDD generation, API runner, and reporters.
- [API fixtures](src/fixtures/api.fixture.ts) — client injection, scenario state, and cleanup.
- [Store feature example](tests/store/post-order.feature) — positive and negative cases together.
- [Step definitions](tests/steps/store.steps.ts) — typed Given/When/Then bindings.
- [Development guidelines](AGENTS.md) — framework architecture and maintenance rules.
