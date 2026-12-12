// Plattform-Weichen der Hülle (Mac / Windows). Reine Funktionen ohne Electron, damit `npm test` sie prüft.
// Mac-Verhalten bleibt wie es war; Windows (und Linux) bekommen eigene Menüs, Update-Wege und Texte.
const PROTOCOL = 'klassentakt';

const isMac = (p = process.platform) => p === 'darwin';
const isWin = (p = process.platform) => p === 'win32';

/** Windows-Architektur für das Update: 'x64' | 'arm64' | null (z.B. 32 Bit: nicht unterstützt). */
const winArch = (a = process.arch) => (a === 'x64' || a === 'arm64' ? a : null);

/** Text im Beamer-Menü. */
const keepAwakeLabel = (p = process.platform) => (isMac(p) ? 'Mac wach halten, solange der Screen offen ist' : 'Computer wach halten, solange der Screen offen ist');

/** klassentakt://-Link in den Startargumenten (Windows startet die App mit dem Link als Argument). */
function deepLinkFromArgv(argv) {
  return (argv || []).find((a) => typeof a === 'string' && a.startsWith(PROTOCOL + '://')) || null;
}

/** Fenster-Optionen des Update-Fensters: «hiddenInset» gibt es nur auf dem Mac. */
function updateWindowOptions(p = process.platform) {
  const o = { width: 440, height: 400, resizable: false, minimizable: false, maximizable: false, fullscreenable: false, title: 'Klassentakt-Update', backgroundColor: '#fff4e6' };
  return isMac(p) ? { ...o, titleBarStyle: 'hiddenInset' } : { ...o, autoHideMenuBar: true };
}

/**
 * Menüpunkte vorne in der Menüleiste.
 * Mac: das App-Menü «Klassentakt» (Über, Updates, Dienste, Ausblenden, Beenden).
 * Windows/Linux: «Datei» mit Beenden; «Über» und «Nach Updates suchen» stehen unter «Hilfe» (siehe helpItems).
 */
function leadMenu(p, { onUpdate }) {
  if (isMac(p)) {
    return {
      label: 'Klassentakt',
      submenu: [
        { role: 'about', label: 'Über Klassentakt' },
        { label: 'Nach Updates suchen …', click: onUpdate },
        { type: 'separator' },
        { role: 'services', label: 'Dienste' },
        { type: 'separator' },
        { role: 'hide', label: 'Klassentakt ausblenden' },
        { role: 'hideOthers', label: 'Andere ausblenden' },
        { role: 'unhide', label: 'Alle einblenden' },
        { type: 'separator' },
        { role: 'quit', label: 'Klassentakt beenden' },
      ],
    };
  }
  return { label: 'Datei', submenu: [{ role: 'quit', label: 'Beenden', accelerator: 'Alt+F4' }] };
}

/** Hilfe-Menü. Auf Windows/Linux kommen «Über» und «Updates» hierher (kein App-Menü). */
function helpItems(p, { version, onOpenSite, onUpdate, onAbout }) {
  const base = [{ label: 'klassentakt.ch im Browser öffnen', click: onOpenSite }, { type: 'separator' }, { label: `App-Version ${version}`, enabled: false }];
  if (isMac(p)) return base;
  return [{ label: 'Nach Updates suchen …', click: onUpdate }, { label: 'Über Klassentakt', click: onAbout }, { type: 'separator' }, ...base];
}

/** «Fenster»-Menü: auf dem Mac die Standardrolle, sonst eine einfache Liste. */
function windowMenu(p) {
  if (isMac(p)) return { role: 'windowMenu', label: 'Fenster' };
  return { label: 'Fenster', submenu: [{ role: 'minimize', label: 'Minimieren' }, { role: 'close', label: 'Schliessen' }] };
}

/* ---------- Windows-Update (latest.json → "win") ---------- */
// latest.json (Mac-kompatibel, Apps ab 0.4.0 lesen nur die obersten Felder):
//   { version, url, sha256, … (Mac-zip),  win: { version?, x64: {url, sha256, sha512, size}, arm64: {…} } }
/** Windows-Eintrag prüfen: Installer-Datei .exe auf demselben Server, SHA-256 Pflicht. null = kein Windows-Update. */
function parseWinLatest(info, arch, base) {
  const w = info && info.win;
  if (!w || !arch || !w[arch]) return null;
  const e = w[arch];
  const version = String(w.version || info.version || '');
  if (!/^\d+\.\d+\.\d+$/.test(version)) throw new Error('latest.json: ungültige Version');
  if (!e.url || !/^[a-f0-9]{64}$/.test(e.sha256 || '')) throw new Error('latest.json (win) unvollständig');
  const u = new URL(e.url, base);
  if (u.origin !== new URL(base).origin || !u.pathname.endsWith('.exe')) throw new Error('Unerwartete Download-Adresse');
  return { version, notes: info.notes || '', url: u.href, sha256: e.sha256, size: e.size || 0, date: info.date };
}

/** Argumente für den NSIS-Installer: still, App danach wieder starten. */
const winInstallerArgs = () => ['/S', '--updated', '--force-run'];

module.exports = { PROTOCOL, isMac, isWin, winArch, keepAwakeLabel, deepLinkFromArgv, updateWindowOptions, leadMenu, helpItems, windowMenu, parseWinLatest, winInstallerArgs };
