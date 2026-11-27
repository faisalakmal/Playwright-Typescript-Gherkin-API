import { expect } from '@playwright/test';
import type { z } from 'zod';
import type { ApiResult } from '../../src/clients/base.client';
import { apiMessageSchema } from '../../src/schemas/common.schema';
import { env } from '../../src/utils/env.config';

export function expectJson<T extends z.ZodType>(
  result: ApiResult,
  status: number,
  schema: T,
): z.output<T> {
  expect(result.response.status(), 'HTTP status').toBe(status);
  expect(result.response.headers()['content-type'], 'JSON Content-Type').toMatch(
    /application\/json/i,
  );
  expect(result.durationMs, `Response SLA < ${env.SLA_MS}ms`).toBeLessThan(env.SLA_MS);
  return schema.parse(result.body);
}
export function expectMessage(result: ApiResult, message?: string) {
  const body = expectJson(result, 200, apiMessageSchema);
  expect(body.code).toBe(200);
  if (message !== undefined) expect(body.message).toBe(message);
  return body;
}
// Poll only temporary 404/read-after-write or a stale same-ID response; transport/5xx fail immediately.
export async function expectPersisted<T extends z.ZodType>(
  read: () => Promise<ApiResult>,
  schema: T,
  matches: (body: z.output<T>) => boolean,
): Promise<z.output<T>> {
  let parsed: z.output<T> | undefined;
  await expect
    .poll(
      async () => {
        const result = await read();
        if (result.response.status() === 404) return false;
        parsed = expectJson(result, 200, schema);
        return matches(parsed);
      },
      { timeout: env.CONSISTENCY_TIMEOUT_MS, intervals: [250, 500, 1000] },
    )
    .toBe(true);
  return parsed!;
}

export async function expectDeleted(read: () => Promise<ApiResult>, message: string) {
  let missing: ApiResult | undefined;
  await expect
    .poll(
      async () => {
        const result = await read();
        const status = result.response.status();
        expect([200, 404], 'Only a stale entity or its deletion is expected').toContain(status);
        if (status === 404) missing = result;
        return status;
      },
      { timeout: env.CONSISTENCY_TIMEOUT_MS, intervals: [250, 500, 1000] },
    )
    .toBe(404);
  expect(expectJson(missing!, 404, apiMessageSchema).message).toBe(message);
}

export function expectStatus(result: ApiResult, status: number) {
  expect(result.response.status(), 'HTTP status').toBe(status);
  expect(result.durationMs, `Response SLA < ${env.SLA_MS}ms`).toBeLessThan(env.SLA_MS);
}
