'use strict';
const test = require('node:test');
const assert = require('node:assert');
const modules = require('../modules');

test('registry: unique module names and collections, every module registers', () => {
  const names = modules.map(m => m.name);
  assert.equal(new Set(names).size, names.length, 'duplicate module name');
  const collections = modules.flatMap(m => m.collections);
  assert.equal(new Set(collections).size, collections.length, 'collection owned by two modules');
  for (const m of modules) assert.equal(typeof m.register, 'function', `${m.name} has no register()`);
});

test('registry: seeds merge without overwriting another module', () => {
  const seen = new Set();
  for (const m of modules) {
    if (!m.seed) continue;
    for (const key of Object.keys(m.seed('2026-12-16'))) {
      assert.ok(!seen.has(key), `seed key ${key} provided by two modules`);
      seen.add(key);
    }
  }
});
