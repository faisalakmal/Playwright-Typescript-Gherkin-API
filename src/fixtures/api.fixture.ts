import { createBdd, test as base } from 'playwright-bdd';
import type { ApiResult } from '../clients/base.client';
import { PetClient } from '../clients/pet.client';
import { StoreClient } from '../clients/store.client';
import { UserClient } from '../clients/user.client';
import type { PetPayload } from '../schemas/pet.schema';
import type { OrderPayload } from '../schemas/store.schema';
import type { UserPayload } from '../schemas/user.schema';
import { buildPet, buildOrder, buildUser } from '../test-data/payload.factory';
import { redact, type RequestLog } from '../utils/diagnostics';

type Resource = { kind: 'pet' | 'order' | 'user'; id: string | number };
type Fixtures = {
  scenario: { result?: ApiResult };
  anonymousStore: StoreClient;
  requestLogs: RequestLog[];
  pets: PetClient;
  store: StoreClient;
  users: UserClient;
  cleanup: Resource[];
  petData: PetPayload;
  orderData: OrderPayload;
  userData: UserPayload;
};
export const test = base.extend<Fixtures>({
  // eslint-disable-next-line no-empty-pattern
  scenario: async ({}, use) => {
    await use({});
  },
  anonymousStore: async ({ playwright, baseURL, requestLogs }, use) => {
    const context = await playwright.request.newContext({
      ...(baseURL ? { baseURL } : {}),
      extraHTTPHeaders: { Accept: 'application/json', 'Content-Type': 'application/json' },
    });
    try {
      await use(new StoreClient(context, requestLogs));
    } finally {
      await context.dispose();
    }
  },
  requestLogs: [
    // Playwright requires an object destructuring pattern for fixture dependencies.
    // eslint-disable-next-line no-empty-pattern
    async ({}, use, testInfo) => {
      const logs: RequestLog[] = [];
      await use(logs);
      if (testInfo.status === 'failed' || testInfo.status !== testInfo.expectedStatus) {
        await testInfo.attach('api-failure-diagnostics', {
          body: JSON.stringify(redact(logs), null, 2),
          contentType: 'application/json',
        });
      }
    },
    { auto: true },
  ],
  pets: async ({ request, requestLogs }, use) => {
    await use(new PetClient(request, requestLogs));
  },
  store: async ({ request, requestLogs }, use) => {
    await use(new StoreClient(request, requestLogs));
  },
  users: async ({ request, requestLogs }, use) => {
    await use(new UserClient(request, requestLogs));
  },
  cleanup: async ({ pets, store, users }, use) => {
    const resources: Resource[] = [];
    await use(resources);
    const failures: string[] = [];
    for (const resource of resources.reverse()) {
      try {
        const result =
          resource.kind === 'pet'
            ? await pets.delete(resource.id)
            : resource.kind === 'order'
              ? await store.deleteOrder(resource.id)
              : await users.delete(String(resource.id));
        if (![200, 404].includes(result.response.status()))
          failures.push(`Cleanup ${resource.kind}: HTTP ${result.response.status()}`);
      } catch {
        failures.push(`Cleanup ${resource.kind}: request failed; see diagnostics`);
      }
    }
    if (failures.length) {
      // A known contract gap must not turn teardown failures into expected failures.
      base.info().expectedStatus = 'passed';
      throw new Error(failures.join('\n'));
    }
  },
  petData: async ({ cleanup }, use) => {
    const payload = buildPet();
    cleanup.push({ kind: 'pet', id: payload.id });
    await use(payload);
  },
  orderData: async ({ cleanup, petData }, use) => {
    const payload = buildOrder(petData.id);
    cleanup.push({ kind: 'order', id: payload.id });
    await use(payload);
  },
  userData: async ({ cleanup }, use) => {
    const payload = buildUser();
    cleanup.push({ kind: 'user', id: payload.username });
    await use(payload);
  },
});
export { expect } from '@playwright/test';

export const { Given, When, Then } = createBdd(test);
