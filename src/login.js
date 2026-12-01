// Anmeldung über Anbieter läuft bei allen gleich: im normalen Browser, zurück in die App per klassentakt://auth?code=…
// (Server: ?app=1, /auth/app/redeem). Im App-Fenster blockiert Google, und Apple würde nur den Browser anmelden.
const PROVIDERS = ['apple', 'jobnavigator', 'google', 'microsoft'];
const NAMES = { apple: 'Apple', jobnavigator: 'Jobnavigator', google: 'Google', microsoft: 'Microsoft' };
const isKt = (h) => h === 'klassentakt.ch' || h.endsWith('.klassentakt.ch');

/** https://klassentakt.ch/auth/<anbieter>/start?next=… → dieselbe Adresse mit app=1, sonst null. */
function externalLoginUrl(u) {
  try {
    const url = new URL(u);
    if (url.protocol !== 'https:' || !isKt(url.hostname)) return null;
    const m = url.pathname.match(/^\/auth\/([a-z]+)\/start\/?$/);
    if (!m || !PROVIDERS.includes(m[1])) return null;
    url.searchParams.set('app', '1');
    return url.toString();
  } catch { return null; }
}
function providerName(u) {
  try { return NAMES[new URL(u).pathname.split('/')[2]] || 'dem Anbieter'; } catch { return 'dem Anbieter'; }
}
module.exports = { PROVIDERS, externalLoginUrl, providerName };
