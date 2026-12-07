# Valhalla look

Everything that makes the desktop look like Valhalla, in seven colours: **Valhalla** (blue → violet with gold), **Ember**, **Moss**, **Glacier**, **Blood Moon**, **Copper** and **Aurora**.

| Part | Source | Ends up in the image |
|---|---|---|
| Palettes | `palettes/<name>.json`; `default-palette` names the image's default | – |
| Generator | `node theme/generate-look.js` (needs rsvg-convert + ImageMagick) redraws everything below from the palettes; the results are committed | – |
| App icons (36 drawings, 64 names) | `icons-src/` | `/usr/share/icons/Valhalla`, `Valhalla-Ember`, … one icon theme per palette |
| COSMIC colours | `builders/<bundle>-dark.ron` / `-light.ron` + `builders/themes.list` | a Constellation pair per palette in Settings → Appearance ("Valhalla Ember Dark", …); the default palette is also the system default. Built by `themegen/` with COSMIC's own theme code in the Containerfile's `look` stage |
| Cursor | `cursor/` – Bibata Modern shapes (GPL-3.0), recoloured per palette | `/usr/share/icons/Valhalla-Cursor`, `Valhalla-Cursor-Ember`, … |
| Wallpaper | Yggdrasil with a barely-there halo, 2880×1800, one per palette | `/usr/share/backgrounds/valhalla/`; each Constellation brings its own; the default palette's is the default and the login screen's |
| Accent swatches | all palettes' colours | Settings → Appearance → Accent |
| Profile picture | Yggdrasil in the default palette | `/usr/share/valhalla/branding/valhalla-avatar.png`, set once per user if they have none |
| Defaults for the build | – | `/usr/share/valhalla/look-default.env` |

`build_files/steps/*-look.sh` installs it all and links each installed app's real icon name to its drawing in every icon theme. `/usr/libexec/valhalla-user-look` runs at login for what lives in the home folder (Flatpak leftovers, Gear Lever AppImage icons, profile picture).

Icons were picked on the "Valhalla icons for COSMIC" review page; picks are recorded in `icons-src/generate.js` (`PICKS`). The *Craft apps' engravings keep their gold-on-blue colours in every palette.
