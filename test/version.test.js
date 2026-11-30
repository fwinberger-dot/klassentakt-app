const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

test('Preload meldet die Version aus package.json', () => {
  const src = fs.readFileSync(path.join(__dirname, '../src/preload.js'), 'utf8');
  assert.equal(/shellVersion: '([^']+)'/.exec(src)[1], require('../package.json').version);
});
