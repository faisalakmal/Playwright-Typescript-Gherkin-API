import { Given, When, Then, expect } from '../../src/fixtures/api.fixture';
import { petSchema } from '../../src/schemas/pet.schema';
import { orderSchema } from '../../src/schemas/store.schema';
import { apiMessageSchema, inventorySchema } from '../../src/schemas/common.schema';
import { invalidId, uniqueId } from '../../src/test-data/payload.factory';
import { expectDeleted, expectJson, expectMessage, expectPersisted } from '../support/assertions';
import { expectRejected } from '../support/contract-gaps';
import { resultOf } from '../support/scenario';

Given(
  'an order for a test-owned pet with quantity {int} and completion {string}',
  async ({ pets, petData, orderData }, quantity: number, complete: string) => {
    expect(expectJson(await pets.create(petData), 200, petSchema)).toEqual(petData);
    await expectPersisted(
      () => pets.get(petData.id),
      petSchema,
      (pet) => pet.id === petData.id,
    );
    orderData.quantity = quantity;
    orderData.complete = complete === 'true';
    orderData.status = orderData.complete ? 'approved' : 'placed';
  },
);
Given('a test-owned order exists', async ({ pets, store, petData, orderData }) => {
  expect(expectJson(await pets.create(petData), 200, petSchema)).toEqual(petData);
  await expectPersisted(
    () => pets.get(petData.id),
    petSchema,
    (pet) => pet.id === petData.id,
  );
  const order = expectJson(await store.createOrder(orderData), 200, orderSchema);
  expect(order.petId).toBe(petData.id);
  await expectPersisted(
    () => store.getOrder(orderData.id),
    orderSchema,
    (body) => body.petId === petData.id,
  );
});
When('I retrieve the store inventory', async ({ store, scenario }) => {
  scenario.result = await store.inventory();
});
When('I retrieve the inventory without an API key', async ({ anonymousStore, scenario }) => {
  scenario.result = await anonymousStore.inventory();
});
When('I place the order', async ({ store, orderData, scenario }) => {
  scenario.result = await store.createOrder(orderData);
});
When('I place an order with an invalid identifier type', async ({ store, orderData, scenario }) => {
  scenario.result = await store.createOrder({ ...orderData, id: invalidId });
});
When('I retrieve my order', async ({ store, orderData, scenario }) => {
  await expectPersisted(
    async () => (scenario.result = await store.getOrder(orderData.id)),
    orderSchema,
    (order) => order.petId === orderData.petId,
  );
});
When('I retrieve a nonexistent order', async ({ store, scenario }) => {
  scenario.result = await store.getOrder(uniqueId());
});
When('I retrieve an order with a malformed identifier', async ({ store, scenario }) => {
  scenario.result = await store.getOrder(invalidId);
});
When('I delete my order', async ({ store, orderData, scenario }) => {
  scenario.result = await store.deleteOrder(orderData.id);
});
When('I delete a nonexistent order', async ({ store, scenario }) => {
  scenario.result = await store.deleteOrder(uniqueId());
});
Then('the inventory contains integer quantities by status', ({ scenario }) => {
  const body = expectJson(resultOf(scenario), 200, inventorySchema);
  expect(Object.keys(body).length).toBeGreaterThan(0);
});
Then('the order response matches my submitted details', ({ orderData, scenario }) => {
  const order = expectJson(resultOf(scenario), 200, orderSchema);
  expect(order).toMatchObject({ ...orderData, shipDate: expect.any(String) });
  expect(Date.parse(order.shipDate)).toBe(Date.parse(orderData.shipDate));
});
Then('my order details are persisted', async ({ store, orderData }) => {
  const order = await expectPersisted(
    () => store.getOrder(orderData.id),
    orderSchema,
    (body) => body.petId === orderData.petId,
  );
  expect(order).toMatchObject({ ...orderData, shipDate: expect.any(String) });
  expect(Date.parse(order.shipDate)).toBe(Date.parse(orderData.shipDate));
});
Then('the order is not found', ({ scenario }) => {
  expect(expectJson(resultOf(scenario), 404, apiMessageSchema).message).toBe('Order not found');
});
Then('the malformed order identifier is rejected', ({ scenario }) => {
  expectRejected(resultOf(scenario), 400, 'malformed-id');
});
Then('the invalid order is rejected', ({ scenario }) => {
  expectRejected(resultOf(scenario), 400, 'invalid-payload');
});
Then('the order deletion is acknowledged', ({ orderData, scenario }) => {
  expectMessage(resultOf(scenario), String(orderData.id));
});
Then('my deleted order is no longer retrievable', async ({ store, orderData }) => {
  await expectDeleted(() => store.getOrder(orderData.id), 'Order not found');
});
Then('the missing order deletion returns not found', ({ scenario }) => {
  expect(expectJson(resultOf(scenario), 404, apiMessageSchema).message).toBe('Order Not Found');
});
