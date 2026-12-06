#!/usr/bin/bash
# Full multimedia codecs (Fedora only ships the patent-free subsets).
# Bluefin used to provide these.
set -euxo pipefail

# Bring the base image's packages to the current repo versions first.
# (kernel excluded: a second kernel in the image breaks bootc, and the TUXEDO
#  modules are built for the image kernel later anyway)
dnf5 -y upgrade --refresh --exclude='kernel*'

# ffmpeg-free -> ffmpeg is RPM Fusion's documented swap; --allowerasing is only
# needed to replace the *-free libraries. The desktop check catches collateral damage.
dnf5 -y swap ffmpeg-free ffmpeg --allowerasing

dnf5 -y install --setopt=install_weak_deps=False \
    gstreamer1-plugins-bad-freeworld \
    gstreamer1-plugins-ugly \
    gstreamer1-plugin-libav \
    libdvdcss

# Hardware H.264/H.265 decoding (mesa freeworld) – best effort only.
# Since Fedora 44 the VA-API drivers live inside mesa-dri-drivers, and RPM
# Fusion's freeworld build conflicts with it; forcing the swap erases the whole
# graphics stack (and COSMIC with it). Try it cleanly, never with --allowerasing.
# Without it: AV1/VP9 are still hardware-decoded, H.264/H.265 run on the CPU.
if dnf5 -y swap mesa-dri-drivers mesa-va-drivers-freeworld; then
    echo "mesa freeworld installed"
else
    echo "::warning::mesa-va-drivers-freeworld not installable cleanly – keeping Fedora mesa (H.264/H.265 decode on CPU)"
fi

rpm -q ffmpeg
bash "${CTX}/build_files/check-desktop.sh"
