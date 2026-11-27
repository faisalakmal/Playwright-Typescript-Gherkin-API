import type { ApiResult } from '../../src/clients/base.client';

export function resultOf(scenario: { result?: ApiResult }): ApiResult {
  if (!scenario.result) throw new Error('No API response: execute the operation before asserting');
  return scenario.result;
}
