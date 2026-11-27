import { Given, When, Then, expect } from '../../src/fixtures/api.fixture';
import { petSchema } from '../../src/schemas/pet.schema';
import { apiMessageSchema } from '../../src/schemas/common.schema';
import { invalidId, uniqueId } from '../../src/test-data/payload.factory';
import {
  expectDeleted,
  expectJson,
  expectMessage,
  expectPersisted,
  expectStatus,
} from '../support/assertions';
import { expectRejected } from '../support/contract-gaps';
import { resultOf } from '../support/scenario';

Given('a unique pet with status {string}', ({ petData }, status: string) => {
  petData.status = petSchema.shape.status.parse(status);
});
Given('a test-owned pet exists', async ({ pets, petData }) => {
  expect(expectJson(await pets.create(petData), 200, petSchema)).toEqual(petData);
  await expectPersisted(
    () => pets.get(petData.id),
    petSchema,
    (pet) => pet.name === petData.name,
  );
});
When('I create the pet', async ({ pets, petData, scenario }) => {
  scenario.result = await pets.create(petData);
});
When('I submit a pet with an invalid identifier type', async ({ pets, petData, scenario }) => {
  scenario.result = await pets.create({ ...petData, id: invalidId });
});
When('I retrieve my pet', async ({ pets, petData, scenario }) => {
  await expectPersisted(
    async () => (scenario.result = await pets.get(petData.id)),
    petSchema,
    (pet) => pet.name === petData.name,
  );
});
When('I retrieve a nonexistent pet', async ({ pets, scenario }) => {
  scenario.result = await pets.get(uniqueId());
});
When('I retrieve a pet with a malformed identifier', async ({ pets, scenario }) => {
  scenario.result = await pets.get(invalidId);
});
When('I update my pet name and mark it sold', async ({ pets, petData, scenario }) => {
  petData.name += '-updated';
  petData.status = 'sold';
  scenario.result = await pets.update(petData);
});
When('I update a pet with an invalid identifier type', async ({ pets, petData, scenario }) => {
  scenario.result = await pets.update({ ...petData, id: invalidId });
});
When('I delete my pet', async ({ pets, petData, scenario }) => {
  scenario.result = await pets.delete(petData.id);
});
When('I delete a nonexistent pet', async ({ pets, scenario }) => {
  scenario.result = await pets.delete(uniqueId());
});
Then('the pet response matches my submitted details', ({ petData, scenario }) => {
  expect(expectJson(resultOf(scenario), 200, petSchema)).toEqual(petData);
});
Then('my pet details are persisted', async ({ pets, petData }) => {
  expect(
    await expectPersisted(
      () => pets.get(petData.id),
      petSchema,
      (pet) => pet.name === petData.name && pet.status === petData.status,
    ),
  ).toEqual(petData);
});
Then('the pet is not found', ({ scenario }) => {
  expect(expectJson(resultOf(scenario), 404, apiMessageSchema).message).toBe('Pet not found');
});
Then('the malformed pet identifier is rejected', ({ scenario }) => {
  expectRejected(resultOf(scenario), 400, 'malformed-id');
});
Then('the invalid pet creation is rejected', ({ scenario }) => {
  expectRejected(resultOf(scenario), 405, 'invalid-payload');
});
Then('the invalid pet update is rejected', ({ scenario }) => {
  expectRejected(resultOf(scenario), 400, 'invalid-payload');
});
Then('the pet deletion is acknowledged', ({ petData, scenario }) => {
  expectMessage(resultOf(scenario), String(petData.id));
});
Then('my deleted pet is no longer retrievable', async ({ pets, petData }) => {
  await expectDeleted(() => pets.get(petData.id), 'Pet not found');
});
Then('the missing pet deletion returns not found', ({ scenario }) => {
  // The demo may return an empty body for this operation.
  expectStatus(resultOf(scenario), 404);
});
