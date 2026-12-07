# Valhalla look

Everything that makes the desktop look like Valhalla. Palette: blue `#4c6ef5` → violet `#7c3aed`, gold `#f6c453`, shadow `#1b1f2e`, ground `#2a2d3a`.

| Part | Source | Ends up in the image |
|---|---|---|
| App icons (35 drawings, 64 names) | `icons-src/` (`node icons-src/generate.js system_files/usr/share/icons/Valhalla`) | `/usr/share/icons/Valhalla` (rendered SVGs are committed) |
| Palette (all colours of the look) | `palette.json` → `node theme/generate-look.js` redraws icons, builders, swatches, wallpaper, profile picture; the cursor reads it at build time | – |
| COSMIC colours | `builders/valhalla-dark.ron` (Fjord), `builders/valhalla-light.ron` (Frost) | system default theme + Constellations "Valhalla Dark" / "Valhalla Light", built by `themegen/` with COSMIC's own theme code |
| Accent swatches | `system_files/usr/share/cosmic/com.system76.CosmicSettings/v1/` | Settings → Appearance → Accent |
| Cursor | `cursor/` – Bibata Modern shapes (GPL-3.0), recoloured | `/usr/share/icons/Valhalla-Cursor` |
| Wallpaper "Yggdrasil" (barely-there gold halo) | rendered from the look review page, 2880×1800 | `/usr/share/backgrounds/valhalla/`, default + both Constellations + login screen |
| Profile picture | gold Yggdrasil on dark, gradient ring | `/usr/share/valhalla/branding/valhalla-avatar.png`, set once per user if they have none |
| GNOME/Qt apps follow COSMIC | `apply_theme_global`, `QT_QPA_PLATFORMTHEME=qt6ct` | system_files |

The theme files and the cursor are built in the Containerfile's `look` stage; `build_files/steps/62-look.sh` installs them and links each installed app's real icon name to its drawing. `/usr/libexec/valhalla-user-look` runs at login and handles what lives in the home folder (Flatpak leftovers, Gear Lever AppImage icons, the qt6ct config).

Icons are reviewed on the "Valhalla icons for COSMIC" page; picks are recorded in `icons-src/generate.js` (`PICKS`).
