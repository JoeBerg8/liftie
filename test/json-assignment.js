import assert from 'node:assert/strict';
import { test } from 'node:test';
import readAssignment from '../lib/tools/json-assignment.js';

// Recover the JSON payload without interpreting any adjacent JavaScript.
test('reads nested JSON without executing the surrounding script', () => {
  const feed = { Lifts: [{ Name: 'Chair "1}"', Status: 1 }] };
  const script = 'throw new Error("not data"); FR.TerrainStatusFeed = ' + JSON.stringify(feed) + '; throw Error("ignored");';
  const assignment = /\bFR\.TerrainStatusFeed\s*=\s*(?=\{)/;
  assert.deepEqual(readAssignment(script, assignment), feed);
  assert.equal(readAssignment('FR.TerrainStatusFeed = {"Lifts":[', assignment), null);
});
