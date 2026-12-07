#!/usr/bin/bash
# The Valhalla look: app icon theme, COSMIC colours (dark + light, as system
# default and as two Constellations), accent swatches, cursor, GNOME and Qt
# apps following COSMIC, and a tidy launcher. Sources live in theme/ in the repo;
# the theme files and the cursor are built in the Containerfile's "look" stage.
set -euxo pipefail

# The default palette and the list of all looks (written by theme/generate-look.js)
source /usr/share/valhalla/look-default.env
ICONS="/usr/share/icons/${ICON_THEME}"
APPS="${ICONS}/scalable/apps"
for t in ${ICON_THEMES}; do test -f "/usr/share/icons/${t}/index.theme"; done

# --- App icons: follow the icon name each installed app really uses ---------
# package -> Valhalla icon file. A plain name gets a link to our drawing; an
# absolute icon path (TCC) or a generic name (shared with other icons, like
# "printer") is replaced in the launcher by our own name instead.
declare -A PKG=(
    [cosmic-files]=com.system76.CosmicFiles
    [cosmic-term]=com.system76.CosmicTerm
    [cosmic-settings]=com.system76.CosmicSettings
    [cosmic-store]=com.system76.CosmicStore
    [cosmic-edit]=com.system76.CosmicEdit
    [cosmic-player]=com.system76.CosmicPlayer
    [cosmic-screenshot]=com.system76.CosmicScreenshot
    [cosmic-monitor]=valhalla-cosmic-monitor
    [tuxedo-control-center]=tuxedo-control-center
    [mediawriter]=org.fedoraproject.MediaWriter
    [gnome-disk-utility]=org.gnome.DiskUtility
    [virt-manager]=virt-manager
    [virt-viewer]=virt-viewer
    [solaar]=solaar
    [system-config-printer]=system-config-printer
    [nautilus-dropbox]=dropbox
    [nautilus]=org.gnome.Nautilus
    [loupe]=org.gnome.Loupe
    [btop]=btop
    [nvtop]=btop
    [code]=code
    [firefox]=firefox
    [Handy]=handy
    [handy]=handy
    [claude-desktop]=claude-desktop
    [claude-desktop-unofficial]=claude-desktop
    [steam]=steam
    [nvidia-settings]=nvidia-settings
    [asusctl-rog-gui]=rog-control-center
)
GENERIC='^(printer|computer|utilities-.*|applications-.*|preferences-.*|system-.*|drive-.*|media-.*|network-.*|video-.*|audio-.*|text-.*|folder.*|user-.*|help-.*)$'
for pkg in "${!PKG[@]}"; do
    rpm -q "${pkg}" >/dev/null 2>&1 || { echo "not installed: ${pkg}"; continue; }
    ours="${PKG[${pkg}]}"
    if [[ ! -e "${APPS}/${ours}.svg" ]]; then
        echo "::warning::Valhalla icon ${ours}.svg missing"; continue
    fi
    while read -r desktop; do
        [[ -f "${desktop}" ]] || continue
        icon=$(sed -n 's/^Icon=//p' "${desktop}" | head -1)
        [[ -n "${icon}" ]] || continue
        base=$(basename "${desktop}" .desktop)
        if [[ "${icon}" =~ ${GENERIC} && "${base,,}" != *"${pkg,,}"* ]]; then
            # a generic icon on a side entry (e.g. one Settings page): keep it
            echo "${desktop}: ${icon} left as it is"
        elif [[ "${icon}" == /* || "${icon}" =~ ${GENERIC} ]]; then
            sed -i "s|^Icon=.*|Icon=${ours}|" "${desktop}"
            echo "${desktop}: Icon ${icon} -> ${ours}"
        elif [[ -e "${APPS}/${icon}.svg" ]]; then
            echo "${desktop}: ${icon} has a Valhalla icon"
        else
            ln -s "${ours}.svg" "${APPS}/${icon}.svg"
            echo "${desktop}: linked ${icon} -> ${ours}"
        fi
    done < <(rpm -ql "${pkg}" | grep -E '^/usr/share/applications/[^/]+\.desktop$' || true)
done
# TCC must not keep its absolute icon path (it lives under /opt)
if [[ -f /usr/share/applications/tuxedo-control-center.desktop ]]; then
    grep -q '^Icon=tuxedo-control-center$' /usr/share/applications/tuxedo-control-center.desktop \
        || echo "::warning::TCC launcher icon not switched"
fi
# The other colour versions get the same extra names
for t in ${ICON_THEMES}; do
    [[ "${t}" == "${ICON_THEME}" ]] && continue
    find "${APPS}" -type l | while read -r l; do
        [[ -e "/usr/share/icons/${t}/scalable/apps/$(basename "${l}")" ]] || cp -P "${l}" "/usr/share/icons/${t}/scalable/apps/"
    done
done
for t in ${ICON_THEMES}; do
    # Every link must point at a real drawing
    find "/usr/share/icons/${t}" -xtype l -print -exec false {} + || { echo "::error::broken icon links in ${t}"; exit 1; }
    gtk-update-icon-cache -f "/usr/share/icons/${t}" 2>/dev/null || true
done

# --- Launcher leftovers (RPM side; Flatpaks are hidden per user) ------------
for id in org.kde.ark com.mattjakeman.ExtensionManager org.gnome.Extensions qt6ct qt5ct \
          org.gnome.SystemMonitor gnome-system-monitor gnome-system-monitor-kde; do
    f="/usr/share/applications/${id}.desktop"
    [[ -f "${f}" ]] || continue
    grep -q '^NoDisplay=true' "${f}" || sed -i '0,/^\[Desktop Entry\]/s//[Desktop Entry]\nNoDisplay=true/' "${f}"
    echo "hidden from the launcher: ${id}"
done

# --- Qt apps: COSMIC writes its colours into qt6ct/qt5ct ---------------------
dnf5 -y install --setopt=install_weak_deps=False --skip-unavailable qt6ct qt5ct || \
    echo "::warning::qt6ct/qt5ct not installed – Qt apps keep their own colours"

# --- COSMIC theme: system default + Constellations ---------------------------
if [[ -f /look/THEME_FAILED || ! -d /look/cosmic ]]; then
    # Fatal since 2026-12-08 (as in Valhalla Minimal, whose theme step failed
    # with only this warning and shipped an image without any Valhalla themes)
    echo "::error::Valhalla COSMIC themes were not generated – see THEME BUILD FAILED in the look stage"
    exit 1
else
    mkdir -p /tmp/valhalla-cosmic-theme
    cp -a /look/cosmic/. /tmp/valhalla-cosmic-theme/
    find /tmp/valhalla-cosmic-theme -type d -empty -delete
    cp -a /tmp/valhalla-cosmic-theme/. /usr/share/cosmic/
    for bundle in ${BUNDLES}; do
        for slug in "${bundle}-dark" "${bundle}-light"; do
            for part in Theme Builder Package Background; do
                d=$(ls -d /usr/share/cosmic/com.system76.CosmicThemeBundle.${slug}.${part}/v*)
                test -n "$(ls -A "${d}")"
            done
        done
    done
    grep -q "\"${ICON_THEME}\"" /usr/share/cosmic/com.system76.CosmicTheme.Dark/v*/icon_theme
    echo "COSMIC themes installed: ${BUNDLES} (dark + light each), default ${BUNDLE}"
fi

# --- Cursor ----------------------------------------------------------------
if [[ -f /look/CURSOR_FAILED || ! -d "/look/icons/${CURSOR_THEME}" ]]; then
    echo "::warning::Valhalla cursors were not built – the default cursor stays"
else
    for c in ${CURSOR_THEMES}; do
        cp -a "/look/icons/${c}" /usr/share/icons/
        test -e "/usr/share/icons/${c}/cursors/left_ptr"
    done
    # Fallback for X11/XWayland apps and anything that reads the "default" theme
    mkdir -p /usr/share/icons/default
    printf '[Icon Theme]\nInherits=%s\n' "${CURSOR_THEME}" > /usr/share/icons/default/index.theme
fi

# --- Wallpaper (default, Constellations, login screen) + profile picture ------
test -s "${WALLPAPER}"
grep -qF "${WALLPAPER}" /usr/share/cosmic/com.system76.CosmicBackground/v1/all
test -s /usr/share/valhalla/branding/valhalla-avatar.png

# --- GNOME (GTK) side: icon + cursor theme for apps that ask gsettings -------
cat > /usr/share/glib-2.0/schemas/zz1-valhalla-look.gschema.override <<EOF
[org.gnome.desktop.interface]
icon-theme='${ICON_THEME}'
cursor-theme='${CURSOR_THEME}'
EOF
glib-compile-schemas /usr/share/glib-2.0/schemas

chmod +x /usr/libexec/valhalla-user-look
dnf5 clean all
