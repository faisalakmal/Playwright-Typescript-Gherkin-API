import { Given, When, Then, expect } from '../../src/fixtures/api.fixture';
import { userSchema } from '../../src/schemas/user.schema';
import { apiMessageSchema } from '../../src/schemas/common.schema';
import { invalidId, buildUser } from '../../src/test-data/payload.factory';
import {
  expectDeleted,
  expectJson,
  expectMessage,
  expectPersisted,
  expectStatus,
} from '../support/assertions';
import { expectRejected } from '../support/contract-gaps';
import { resultOf } from '../support/scenario';

Given('a unique user payload', ({ userData }) => {
  expect(userData.username).toBeTruthy();
});
Given('a test-owned user exists', async ({ users, userData }) => {
  expectMessage(await users.create(userData), String(userData.id));
  await expectPersisted(
    () => users.get(userData.username),
    userSchema,
    (user) => user.id === userData.id,
  );
});
Given('my demo login is acknowledged', async ({ users, userData }) => {
  expectMessage(await users.create(userData), String(userData.id));
  const body = expectMessage(await users.login(userData.username, userData.password));
  expect(body.message).toMatch(/^logged in user session:/);
});
When('I create the user', async ({ users, userData, scenario }) => {
  scenario.result = await users.create(userData);
});
When('I create a user with an invalid identifier type', async ({ users, userData, scenario }) => {
  scenario.result = await users.create({ ...userData, id: invalidId });
});
When('I retrieve my user', async ({ users, userData, scenario }) => {
  await expectPersisted(
    async () => (scenario.result = await users.get(userData.username)),
    userSchema,
    (user) => user.id === userData.id,
  );
});
When('I retrieve a nonexistent user', async ({ users, scenario }) => {
  scenario.result = await users.get(buildUser().username);
});
When('I update my user contact details and status', async ({ users, userData, scenario }) => {
  userData.firstName += '-updated';
  userData.email = `updated-${userData.email}`;
  userData.userStatus = 2;
  scenario.result = await users.update(userData.username, userData);
});
When('I update a user with an invalid identifier type', async ({ users, userData, scenario }) => {
  scenario.result = await users.update(userData.username, { ...userData, id: invalidId });
});
When('I delete my user', async ({ users, userData, scenario }) => {
  scenario.result = await users.delete(userData.username);
});
When('I delete a nonexistent user', async ({ users, scenario }) => {
  scenario.result = await users.delete(buildUser().username);
});
When('I log in with my demo user', async ({ users, userData, scenario }) => {
  scenario.result = await users.login(userData.username, userData.password);
});
When('I log in with nonexistent credentials', async ({ users, userData, scenario }) => {
  scenario.result = await users.login(userData.username, 'definitely-wrong-password');
});
When('I log out', async ({ users, scenario }) => {
  scenario.result = await users.logout();
});
Then('the user write is acknowledged', ({ userData, scenario }) => {
  expectMessage(resultOf(scenario), String(userData.id));
});
Then('the user response matches my submitted public details', ({ userData, scenario }) => {
  const expected = userSchema.omit({ password: true }).strip().parse(userData);
  const actual = userSchema
    .omit({ password: true })
    .strip()
    .parse(expectJson(resultOf(scenario), 200, userSchema));
  expect(actual).toEqual(expected);
});
Then('my user details are persisted', async ({ users, userData }) => {
  const user = await expectPersisted(
    () => users.get(userData.username),
    userSchema,
    (body) => body.id === userData.id && body.firstName === userData.firstName,
  );
  // Exclude credentials from both operands so assertion diffs stay safe.
  const publicSchema = userSchema.omit({ password: true }).strip();
  expect(publicSchema.parse(user)).toEqual(publicSchema.parse(userData));
});
Then('the user is not found', ({ scenario }) => {
  expect(expectJson(resultOf(scenario), 404, apiMessageSchema).message).toBe('User not found');
});
Then('the invalid user payload is rejected', ({ scenario }) => {
  expectRejected(resultOf(scenario), 400, 'invalid-payload');
});
Then('the invalid login is rejected', ({ scenario }) => {
  expectRejected(resultOf(scenario), 400, 'invalid-login');
});
Then('the user deletion is acknowledged', ({ userData, scenario }) => {
  expectMessage(resultOf(scenario), userData.username);
});
Then('my deleted user is no longer retrievable', async ({ users, userData }) => {
  await expectDeleted(() => users.get(userData.username), 'User not found');
});
Then('the missing user deletion returns not found', ({ scenario }) => {
  expectStatus(resultOf(scenario), 404);
});
Then('the login acknowledgement includes expiry and rate limit headers', ({ scenario }) => {
  const result = resultOf(scenario);
  expect(expectMessage(result).message).toMatch(/^logged in user session:/);
  expect(result.response.headers()['x-expires-after']).toBeTruthy();
  expect(result.response.headers()['x-rate-limit']).toMatch(/^\d+$/);
});
Then('logout is acknowledged', ({ scenario }) => {
  expectMessage(resultOf(scenario), 'ok');
});
