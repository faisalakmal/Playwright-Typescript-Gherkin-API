import { expect, test } from '../../src/fixtures/api.fixture';
import type { ApiResult } from '../../src/clients/base.client';
import { apiMessageSchema } from '../../src/schemas/common.schema';
import { env } from '../../src/utils/env.config';
import { expectJson } from './assertions';

type Gap = 'malformed-id' | 'invalid-payload' | 'invalid-login';

export function expectRejected(result: ApiResult, expectedStatus: number, gap: Gap) {
  const url = new URL(env.BASE_URL);
  const publicDemo =
    url.protocol === 'https:' && url.host === 'petstore.swagger.io' && url.pathname === '/v2/';
  const knownStatus = gap === 'malformed-id' ? 404 : gap === 'invalid-login' ? 200 : 500;
  const status = result.response.status();
  // Validate the known defect before annotating. A different error is a real failure.
  expect(publicDemo ? [expectedStatus, knownStatus] : [expectedStatus]).toContain(status);
  if (status !== expectedStatus) {
    const body = expectJson(result, knownStatus, apiMessageSchema);
    if (gap === 'malformed-id') expect(body.message).toContain('NumberFormatException');
    else if (gap === 'invalid-login') {
      expect(body.code).toBe(200);
      expect(body.message).toMatch(/^logged in user session:/);
    } else {
      expect(body.code).toBe(500);
      expect(body.message).toBe('something bad happened');
    }
  }
  test.fail(
    publicDemo,
    `Known public-demo ${gap}: expected ${expectedStatus}, observed ${knownStatus}`,
  );
  expect(status).toBe(expectedStatus);
}
