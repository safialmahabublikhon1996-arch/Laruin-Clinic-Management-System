'use strict';
/* Core JSON-file store. Modules never touch the file directly; they receive
   `ctx.db` and call `ctx.save()` after a mutation. Swapping this file for a
   real database later should not require touching any module. */
const fs = require('node:fs');
const path = require('node:path');

function createStore(file, seedData) {
  let db;
  try {
    db = JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch {
    db = seedData;
    save();
  }
  function save() {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, JSON.stringify(db, null, 2));
  }
  return { db, save };
}

module.exports = { createStore };
