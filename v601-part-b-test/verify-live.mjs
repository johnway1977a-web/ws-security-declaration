import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';

const endpoint = process.argv[2];
assert(endpoint, 'Pass the dedicated TEST deployment /exec URL.');
async function submit(submissionId) {
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {'Content-Type': 'text/plain;charset=UTF-8'},
    body: JSON.stringify({action: 'assignTestSerial', submissionId}),
    signal: AbortSignal.timeout(25000)
  });
  assert(response.ok, 'Register HTTP ' + response.status);
  const data = await response.json();
  assert.equal(data.ok, true);
  assert.equal(data.submissionId, submissionId);
  assert.match(data.serial, /^[0-9]{6}$/);
  return data.serial;
}

const id = randomUUID();
const first = await submit(id);
const second = await submit(randomUUID());
assert.equal(Number(second), Number(first) + 1);
console.log('Consecutive submissions:', first, second);
const overlapId = randomUUID();
const [a, b, duplicate] = await Promise.all([
  submit(overlapId), submit(randomUUID()), submit(overlapId)
]);
assert.notEqual(a, b);
assert.equal(a, duplicate);
console.log('Overlapping submissions:', a, b, '| Concurrent duplicate:', duplicate);
const retry = await submit(id);
assert.equal(retry, first);
console.log('Retry returned original:', retry);
