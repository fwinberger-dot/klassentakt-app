const test = require('node:test');
const assert = require('node:assert');
const { PROVIDERS, externalLoginUrl, providerName } = require('../src/login');

test('alle Anbieter laufen über den Browser und kommen in die App zurück', () => {
  assert.deepEqual(PROVIDERS, ['apple', 'jobnavigator', 'google', 'microsoft']);
  for (const p of PROVIDERS) {
    for (const h of ['klassentakt.ch', 'staging.klassentakt.ch']) {
      const u = new URL(externalLoginUrl(`https://${h}/auth/${p}/start?next=%2Fx`));
      assert.equal(u.hostname, h);
      assert.equal(u.searchParams.get('app'), '1');
      assert.equal(u.searchParams.get('next'), '/x');
    }
  }
  assert.equal(providerName('https://klassentakt.ch/auth/apple/start'), 'Apple');
});
test('fremde Seiten und andere Wege nie', () => {
  for (const u of ['https://example.com/auth/apple/start', 'https://xklassentakt.ch/auth/apple/start', 'http://klassentakt.ch/auth/apple/start',
    'https://klassentakt.ch/auth/apple/callback', 'https://klassentakt.ch/auth/app/redeem', 'https://klassentakt.ch/', 'kaputt']) assert.equal(externalLoginUrl(u), null);
});
