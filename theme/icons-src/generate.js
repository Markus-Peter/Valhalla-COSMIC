// Renders the approved Valhalla icons (fixed palette) into an icon theme folder.
// Usage: node generate.js <out-dir>   (out-dir = .../usr/share/icons/Valhalla)
const fs = require('fs'), path = require('path');
const { svg } = require('./render.js');
const { ICONS: H } = require('./hyprland-icons.js');
const { NEW } = require('./new-icons.js');
const { NEW2 } = require('./new-icons2.js');
const { OCS } = require('./ocs.js');
const { FREECAD } = require('./freecad.js');
const R4 = { opencadstudio: OCS, freecad: FREECAD };
// Colours come from theme/palette.json (or the file given as the 2nd argument)
const COL = JSON.parse(fs.readFileSync(process.argv[3] || path.join(__dirname, '..', 'palette.json'), 'utf8')).icons;
// id: [source, option index, icon names]  (first name is the real file, the rest are symlinks)
const PICKS = {
  cosmicfiles: [NEW, 1, ['com.system76.CosmicFiles']],
  cosmicterm: [NEW, 0, ['com.system76.CosmicTerm']],
  cosmicsettings: [NEW, 1, ['com.system76.CosmicSettings']],
  cosmicstore: [NEW, 0, ['com.system76.CosmicStore']],
  cosmicedit: [NEW, 0, ['com.system76.CosmicEdit']],
  cosmicplayer: [NEW, 0, ['com.system76.CosmicPlayer']],
  cosmicscreenshot: [NEW, 0, ['com.system76.CosmicScreenshot']],
  cosmicmonitor: [NEW, 0, ['valhalla-cosmic-monitor', 'com.system76.CosmicMonitor', 'io.github.cosmic_utils.cosmic-monitor', 'cosmic-monitor']],
  tcc: [NEW, 0, ['tuxedo-control-center']],
  mediawriter: [NEW, 0, ['org.fedoraproject.MediaWriter', 'mediawriter']],
  disks: [NEW, 0, ['org.gnome.DiskUtility', 'gnome-disks']],
  virtmanager: [NEW, 0, ['virt-manager']],
  remoteviewer: [NEW, 1, ['virt-viewer', 'remote-viewer']],
  solaar: [NEW, 1, ['solaar']],
  printer: [NEW, 1, ['system-config-printer']],
  dropbox: [NEW, 0, ['dropbox', 'com.dropbox.Client']],
  files: [H, 0, ['org.gnome.Nautilus']],
  loupe: [H, 0, ['org.gnome.Loupe']],
  monitor: [H, 0, ['btop', 'nvtop']],
  solidcraft: [H, 0, ['io.tangencylabs.solidcraft', 'solidcraft']],
  claudecode: [H, 0, ['valhalla-claude-code']],
  gearlever: [NEW2, 0, ['it.mijorus.gearlever']],
  localsend: [NEW2, 1, ['org.localsend.localsend_app', 'localsend']],
  mitcad: [NEW2, 1, ['mitcad', 'mycad', 'MyCAD', 'MitCad']],
  speech: [NEW2, 1, ['handy', 'Handy', 'com.pais.handy']],
  bazaar: [NEW2, 0, ['io.github.kolunmi.Bazaar']],
  filmcraft: [NEW2, 2, ['ai.storyteller.filmcraft', 'filmcraft']],
  lightcraft: [NEW2, 2, ['ai.storyteller.lightcraft', 'lightcraft']],
  photocraft: [NEW2, 0, ['ai.storyteller.photocraft', 'photocraft']],
  firefox: [NEW2, 1, ['firefox', 'org.mozilla.firefox']],
  freecad: [R4, 1, ['org.freecad.FreeCAD', 'freecad', 'FreeCAD']],
  opencadstudio: [R4, 0, ['open_cad_studio', 'opencadstudio', 'open-cad-studio', 'OpenCADStudio']],
  lmstudio: [NEW2, 1, ['lm-studio', 'lmstudio', 'lmstudio-bin', 'ai.lmstudio.lm-studio']],
  vlc: [NEW2, 0, ['vlc', 'org.videolan.VLC']],
  vscode: [NEW2, 0, ['code', 'vscode', 'com.visualstudio.code']],
  claude: [NEW2, 1, ['claude-desktop', 'claude-desktop-unofficial', 'claude', 'valhalla-claude']],
};
const out = process.argv[2], dir = path.join(out, 'scalable', 'apps');
fs.mkdirSync(dir, { recursive: true });
const list = [];
for (const [id, [src, i, names]] of Object.entries(PICKS)) {
  const o = src[id][i]; if (!o) throw new Error('missing ' + id + ' ' + i);
  fs.writeFileSync(path.join(dir, names[0] + '.svg'), svg(o, COL, false) + '\n');
  for (const n of names.slice(1)) { const l = path.join(dir, n + '.svg'); try { fs.unlinkSync(l); } catch (e) {} fs.symlinkSync(names[0] + '.svg', l); }
  list.push(`${id}\t${names.join(' ')}`);
}
fs.writeFileSync(path.join(out, 'index.theme'), `[Icon Theme]
Name=Valhalla
Comment=Valhalla COSMIC app icons: blue to violet with gold, drawn after each app's own logo
Inherits=Cosmic,Adwaita,hicolor
Example=com.system76.CosmicFiles
Directories=scalable/apps

[scalable/apps]
Size=64
MinSize=8
MaxSize=512
Type=Scalable
Context=Applications
`);
console.log(list.length + ' icons'); console.log(list.join('\n'));
