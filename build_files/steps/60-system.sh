#!/usr/bin/bash
# System files, /opt relocation, services, image signing policy, cleanup.
set -euxo pipefail

# --- Copy system_files into the image ---------------------------------------
cp -a "${CTX}/system_files/." /
chmod +x /usr/libexec/valhalla-* /usr/bin/valhalla-*

# --- /opt → /usr/lib/opt ----------------------------------------------------
# On atomic systems /opt -> /var/opt, and /var is NOT updated by image updates.
# Move everything RPMs put there into /usr and link it back at boot.
if [[ -d /var/opt ]] && [[ -n "$(ls -A /var/opt)" ]]; then
    mkdir -p /usr/lib/opt
    echo "d /var/opt 0755 root root -" > /usr/lib/tmpfiles.d/valhalla-opt.conf
    for dir in /var/opt/*; do
        name=$(basename "${dir}")
        mv "${dir}" "/usr/lib/opt/${name}"
        echo "L+ /var/opt/${name} - - - - /usr/lib/opt/${name}" >> /usr/lib/tmpfiles.d/valhalla-opt.conf
    done
    cat /usr/lib/tmpfiles.d/valhalla-opt.conf
fi

# SELinux: label /usr/lib/opt exactly like /opt. Without this everything there
# is lib_t ("library"), and systemd services may not start from lib_t files
# (TCC's tccd failed with "denied { entrypoint }").
dnf5 -y install --setopt=install_weak_deps=False policycoreutils-python-utils
semanage fcontext -a -e /opt /usr/lib/opt
TCCD=/usr/lib/opt/tuxedo-control-center/resources/dist/tuxedo-control-center/data/service/tccd
LABEL=$(matchpathcon -n "${TCCD}")
echo "tccd will be labelled: ${LABEL}"
if [[ "${LABEL}" == *":lib_t:"* ]]; then
    echo "::error::tccd would still be labelled lib_t – TCC service would not start"
    exit 1
fi

# --- Login screen -----------------------------------------------------------
# Fedora enables the display manager at install time (presets), not in the
# image. Systems that arrive via `bootc switch` (e.g. from Bluefin with GDM)
# would otherwise boot to a text console. Make it part of the image.
bash "${CTX}/build_files/check-desktop.sh"
if [[ ! -e /etc/systemd/system/display-manager.service ]]; then
    for unit in cosmic-greeter.service greetd.service; do
        if [[ -f "/usr/lib/systemd/system/${unit}" ]]; then
            systemctl enable --force "${unit}"
            break
        fi
    done
fi
systemctl set-default graphical.target
# Must exist, or the laptop boots to a text console
ls -l /etc/systemd/system/display-manager.service
test -e /etc/systemd/system/display-manager.service

# --- Layer grouping for rechunking -----------------------------------------
# TCC lives in /usr/lib/opt after the move, so rpm-ostree can't match it to its
# package any more; give it a layer of its own (changes only with TCC updates).
if [[ -d /usr/lib/opt/tuxedo-control-center ]]; then
    bash "${CTX}/build_files/component.sh" tuxedo-control-center /usr/lib/opt/tuxedo-control-center
fi
getfattr -n user.component /usr/lib/opt/tuxedo-control-center 2>/dev/null || true

# --- Services ---------------------------------------------------------------
systemctl enable tccd.service tccd-sleep.service
systemctl enable docker.socket
# libvirt: Fedora's presets already enable the modular daemons (virtqemud etc.)
systemctl enable tailscaled.service
systemctl enable valhalla-groups.service
# Flatpaks from Flathub, not Fedora's remote: Fedora's builds have no H.264/H.265
# (VLC: "Codec not supported"). New installs never get Fedora's remote (masked
# so presets can't bring it back); valhalla-flathub moves existing systems over once.
systemctl enable valhalla-flathub.service
if [[ -f /usr/lib/systemd/system/flatpak-add-fedora-repos.service ]]; then
    systemctl mask flatpak-add-fedora-repos.service
fi
# Automatic updates: download + stage in the background, applied on the next
# reboot you choose (never reboots on its own)
if [[ -f /etc/rpm-ostreed.conf ]] && grep -qE '^#?AutomaticUpdatePolicy=' /etc/rpm-ostreed.conf; then
    sed -i -E 's/^#?AutomaticUpdatePolicy=.*/AutomaticUpdatePolicy=stage/' /etc/rpm-ostreed.conf
else
    printf '[Daemon]\nAutomaticUpdatePolicy=stage\n' > /etc/rpm-ostreed.conf
fi
systemctl enable rpm-ostreed-automatic.timer

# --- Image signature policy (only once cosign.pub is committed) -------------
IMAGE_VENDOR=${IMAGE_VENDOR,,}   # registry paths are lowercase
if [[ -f "${CTX}/cosign.pub" ]]; then
    install -Dm644 "${CTX}/cosign.pub" "/etc/pki/containers/${IMAGE_NAME}.pub"
    cat > "/etc/containers/registries.d/${IMAGE_NAME}.yaml" <<EOF
docker:
  ghcr.io/${IMAGE_VENDOR}/${IMAGE_NAME}:
    use-sigstore-attachments: true
EOF
    POLICY=/etc/containers/policy.json
    # The base image keeps the default policy in /usr/share; /etc overrides it
    if [[ ! -f "${POLICY}" ]]; then
        if [[ -f /usr/share/containers/policy.json ]]; then
            cp /usr/share/containers/policy.json "${POLICY}"
        else
            echo '{"default":[{"type":"insecureAcceptAnything"}],"transports":{"docker":{}}}' > "${POLICY}"
        fi
    fi
    jq --arg img "ghcr.io/${IMAGE_VENDOR}/${IMAGE_NAME}" \
       --arg key "/etc/pki/containers/${IMAGE_NAME}.pub" \
       '.transports.docker[$img] = [{"type":"sigstoreSigned","keyPath":$key,"signedIdentity":{"type":"matchRepository"}}]' \
       "${POLICY}" > /tmp/policy.json
    mv /tmp/policy.json "${POLICY}"
else
    echo "::warning::cosign.pub not in repo – image signature policy not installed"
fi

# --- No Fedora logos ---------------------------------------------------------
# Fedora's trademark guidelines: a system derived from Fedora uses
# generic-logos (neutral artwork under the same file names) instead of
# fedora-logos. Plymouth and the greeter only need "system-logos", which both
# provide. The desktop check proves the swap took nothing of COSMIC with it.
if rpm -q fedora-logos >/dev/null 2>&1; then
    dnf5 -y swap fedora-logos generic-logos
fi
rpm -q generic-logos
if rpm -q fedora-logos >/dev/null 2>&1; then
    echo "::error::fedora-logos is still installed"; exit 1
fi
bash "${CTX}/build_files/check-desktop.sh"

# --- os-release branding ----------------------------------------------------
echo "os-release from the base image:"; cat /usr/lib/os-release
sed -i \
    -e 's/^VARIANT=.*/VARIANT="Valhalla COSMIC"/' \
    -e 's/^VARIANT_ID=.*/VARIANT_ID=valhalla-cosmic/' \
    /usr/lib/os-release
# PRETTY_NAME (boot menu entries, About page, fastfetch) leads with Valhalla and
# says what it is based on – Fedora's trademark guidelines allow "based on
# Fedora", not presenting a remix as Fedora. NAME and ID stay Fedora: dnf,
# bootc and the package repos rely on them.
sed -i -E \
    -e 's/^PRETTY_NAME="Fedora Linux ([^ ]+) \([^)]*\)"/PRETTY_NAME="Valhalla COSMIC \1 (based on Fedora)"/' \
    -e 's/^(VERSION="[^(]*)\([^)]*\)"/\1(Valhalla COSMIC)"/' \
    -e 's/^LOGO=.*/LOGO=valhalla-logo/' \
    -e 's#^HOME_URL=.*#HOME_URL="https://github.com/Markus-Peter/Valhalla-COSMIC"#' \
    -e 's#^DOCUMENTATION_URL=.*#DOCUMENTATION_URL="https://github.com/Markus-Peter/Valhalla-COSMIC"#' \
    -e 's#^BUG_REPORT_URL=.*#BUG_REPORT_URL="https://github.com/Markus-Peter/Valhalla-COSMIC/issues"#' \
    /usr/lib/os-release
cat /usr/lib/os-release
grep -q '^PRETTY_NAME="Valhalla COSMIC .* (based on Fedora)"$' /usr/lib/os-release
grep -q '^LOGO=valhalla-logo$' /usr/lib/os-release
grep -q '^ID=fedora$' /usr/lib/os-release
# The icon LOGO names (the Yggdrasil logo, for tools that show the OS logo)
install -Dm644 /usr/share/valhalla/branding/valhalla-logo.svg \
    /usr/share/icons/hicolor/scalable/apps/valhalla-logo.svg

# --- Cleanup ----------------------------------------------------------------
dnf5 clean all
rm -rf /var/log/dnf5* /var/lib/dnf /tmp/* || true
