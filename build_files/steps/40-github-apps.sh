#!/usr/bin/bash
# Apps that ship as RPMs in GitHub releases (same approach as v1), plus Nerd Fonts.
set -euxo pipefail

# Use the build's GitHub token if provided (avoids API rate limits)
AUTH=()
if [[ -s /run/secrets/GITHUB_TOKEN ]]; then
    AUTH=(-H "Authorization: Bearer $(cat /run/secrets/GITHUB_TOKEN)")
fi

latest_asset() {
    # $1 = owner/repo, $2 = regex the asset URL must match
    curl -fsSL "${AUTH[@]}" "https://api.github.com/repos/$1/releases/latest" \
        | grep -oE '"browser_download_url": *"[^"]+"' \
        | cut -d'"' -f4 \
        | grep -E "$2" \
        | head -n1
}

# --- Handy: offline speech-to-text ------------------------------------------
URL=$(latest_asset cjpais/Handy 'x86_64\.rpm$')
echo "Handy: ${URL}"; test -n "${URL}"
dnf5 -y install "${URL}"

# --- Claude desktop (official app, repackaged by claude-desktop-debian) -----
URL=$(latest_asset aaddrick/claude-desktop-debian 'claude-desktop[^/]*x86_64\.rpm$')
echo "Claude desktop: ${URL}"; test -n "${URL}"
dnf5 -y install "${URL}"

# --- Nerd Fonts (not packaged in Fedora) ------------------------------------
for font in JetBrainsMono CascadiaCode; do
    URL=$(latest_asset ryanoasis/nerd-fonts "/${font}\.tar\.xz$")
    echo "Nerd Font ${font}: ${URL}"; test -n "${URL}"
    mkdir -p "/usr/share/fonts/nerd-fonts/${font}"
    curl -fsSL "${URL}" | tar -xJ -C "/usr/share/fonts/nerd-fonts/${font}"
done
fc-cache -f /usr/share/fonts/nerd-fonts
bash "${CTX}/build_files/component.sh" nerd-fonts /usr/share/fonts/nerd-fonts

rpm -qa | grep -iE '^(handy|claude-desktop)'
