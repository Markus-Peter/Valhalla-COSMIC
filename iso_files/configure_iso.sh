#!/usr/bin/bash
# Runs inside the live ISO's root filesystem (Titanoboa hook-post-rootfs).
# Adds the Anaconda installer and points it at the Valhalla COSMIC container
# image, so "Install to disk" installs the image that keeps updating from ghcr.io.
set -euxo pipefail

IMAGE="ghcr.io/markus-peter/valhalla-cosmic:latest"

dnf5 -y install --setopt=install_weak_deps=False \
    anaconda-live libblockdev-btrfs

# Install the container image instead of copying the live system.
# Signature checks are switched on after install (see README):
#   sudo bootc switch --enforce-container-sigpolicy ghcr.io/markus-peter/valhalla-cosmic:latest
mkdir -p /usr/share/anaconda
cat > /usr/share/anaconda/interactive-defaults.ks <<EOF
ostreecontainer --url=${IMAGE} --transport=registry --no-signature-verification
EOF

# Don't let the live session try to update itself in the background
systemctl disable rpm-ostreed-automatic.timer 2>/dev/null || true

dnf5 clean all
