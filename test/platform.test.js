// npm test – Plattform-Weichen (Mac bleibt wie bisher, Windows bekommt eigene Wege).
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');
const { execFileSync } = require('child_process');
const P = require('../src/platform');

const H = 'b'.repeat(64);
const labels = (t) => t.submenu.map((i) => i.label || i.role || i.type);

test('Mac: App-Menü «Klassentakt» wie bisher', () => {
  const m = P.leadMenu('darwin', { onUpdate() {} });
  assert.strictEqual(m.label, 'Klassentakt');
  assert.deepStrictEqual(m.submenu.map((i) => i.role).filter(Boolean), ['about', 'services', 'hide', 'hideOthers', 'unhide', 'quit']);
  assert.ok(m.submenu.some((i) => i.label === 'Nach Updates suchen …'));
  assert.deepStrictEqual(P.windowMenu('darwin'), { role: 'windowMenu', label: 'Fenster' });
  assert.deepStrictEqual(labels({ submenu: P.helpItems('darwin', { version: '1.2.3' }) }), ['klassentakt.ch im Browser öffnen', 'separator', 'App-Version 1.2.3']);
});

test('Windows: Datei-Menü ohne Mac-Rollen, Updates und Über unter Hilfe', () => {
  const m = P.leadMenu('win32', { onUpdate() {} });
  assert.strictEqual(m.label, 'Datei');
  const roles = m.submenu.map((i) => i.role);
  assert.deepStrictEqual(roles, ['quit']);
  assert.ok(!JSON.stringify(m).includes('services') && !JSON.stringify(m).includes('hideOthers'));
  const h = P.helpItems('win32', { version: '1.2.3' }).map((i) => i.label || i.type);
  assert.ok(h.includes('Nach Updates suchen …') && h.includes('Über Klassentakt'));
  assert.notStrictEqual(P.windowMenu('win32').role, 'windowMenu');
});

test('Beamer-Text und Update-Fenster', () => {
  assert.match(P.keepAwakeLabel('darwin'), /^Mac wach/);
  assert.match(P.keepAwakeLabel('win32'), /^Computer wach/);
  assert.strictEqual(P.updateWindowOptions('darwin').titleBarStyle, 'hiddenInset');
  assert.strictEqual(P.updateWindowOptions('win32').titleBarStyle, undefined);
});

test('Login-Rückweg: klassentakt://-Link in den Startargumenten', () => {
  assert.strictEqual(P.deepLinkFromArgv(['C:\\k\\Klassentakt.exe', 'klassentakt://auth?code=abc']), 'klassentakt://auth?code=abc');
  assert.strictEqual(P.deepLinkFromArgv(['Klassentakt.exe', '--foo']), null);
  assert.strictEqual(P.deepLinkFromArgv(undefined), null);
});

test('Architektur', () => {
  assert.strictEqual(P.winArch('x64'), 'x64');
  assert.strictEqual(P.winArch('arm64'), 'arm64');
  assert.strictEqual(P.winArch('ia32'), null);
});

const base = 'https://klassentakt.ch/download/';
const mac = { version: '0.5.0', url: 'Klassentakt-mac.zip', sha256: 'a'.repeat(64) };

test('Windows-Update: win-Eintrag lesen, nur .exe auf demselben Server', () => {
  const info = { ...mac, notes: 'n', win: { x64: { url: 'Klassentakt-win-x64.exe', sha256: H, size: 5 } } };
  const w = P.parseWinLatest(info, 'x64', base);
  assert.strictEqual(w.url, base + 'Klassentakt-win-x64.exe');
  assert.strictEqual(w.version, '0.5.0');
  assert.strictEqual(P.parseWinLatest(info, 'arm64', base), null); // keine arm64-Datei → kein Update
  assert.strictEqual(P.parseWinLatest(mac, 'x64', base), null); // altes latest.json ohne win
  assert.strictEqual(P.parseWinLatest(info, null, base), null);
  const bad = (e) => assert.throws(() => P.parseWinLatest({ ...mac, win: { x64: e } }, 'x64', base));
  bad({ url: 'https://example.com/x.exe', sha256: H });
  bad({ url: 'Klassentakt-mac.zip', sha256: H });
  bad({ url: 'x.exe', sha256: 'zz' });
  assert.ok(P.winInstallerArgs().includes('/S'));
});

test('Windows-Version kann der Mac-Version hinterherlaufen', () => {
  const w = P.parseWinLatest({ ...mac, win: { version: '0.4.9', x64: { url: 'a.exe', sha256: H } } }, 'x64', base);
  assert.strictEqual(w.version, '0.4.9');
});

test('latest.json mit Windows: Mac-Felder unverändert, Mac-Apps nehmen sie weiter an', () => {
  const Module = require('module'); const real = Module._load;
  Module._load = (r, ...a) => (r === 'electron' ? { app: {}, net: {}, shell: {}, BrowserWindow: class {}, ipcMain: {} } : real(r, ...a));
  const up = require('../src/updater'); Module._load = real;
  const v = require('../package.json').version;
  const dist = fs.mkdtempSync(path.join(os.tmpdir(), 'kt-win-'));
  fs.writeFileSync(path.join(dist, `Klassentakt-${v}-mac.zip`), 'z');
  fs.writeFileSync(path.join(dist, `Klassentakt-${v}.dmg`), 'd');
  fs.writeFileSync(path.join(dist, `Klassentakt-${v}-win-x64.exe`), 'exe64');
  fs.writeFileSync(path.join(dist, `Klassentakt-${v}-win-arm64.exe`), 'exearm');
  execFileSync(process.execPath, [path.join(__dirname, '..', 'scripts', 'latest-json.js')], { env: { ...process.env, KT_DIST: dist }, stdio: 'ignore' });
  const dl = path.join(dist, 'download');
  const j = JSON.parse(fs.readFileSync(path.join(dl, 'latest.json'), 'utf8'));
  assert.strictEqual(j.url, 'Klassentakt-mac.zip');
  assert.strictEqual(up.parseLatest(j).url, base + 'Klassentakt-mac.zip');
  assert.strictEqual(j.win.x64.sha256, crypto.createHash('sha256').update('exe64').digest('hex'));
  assert.strictEqual(P.parseWinLatest(j, 'arm64', base).url, base + 'Klassentakt-win-arm64.exe');
  assert.ok(fs.existsSync(path.join(dl, 'Klassentakt-win-x64.exe')));
  fs.rmSync(dist, { recursive: true, force: true });
});
