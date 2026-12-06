#!/usr/bin/bash
# Full multimedia codecs + AMD hardware video decoding (Fedora only ships the
# patent-free subsets). Bluefin used to provide these.
set -euxo pipefail

# Bring the base image's packages to the current repo versions first.
# mesa-va-drivers-freeworld must match the installed mesa version exactly;
# if it doesn't, dnf would "solve" it by erasing everything that depends on
# mesa – including the whole COSMIC desktop. So: upgrade, then swap WITHOUT
# --allowerasing, and let the build fail rather than silently remove things.
# (kernel excluded: a second kernel in the image breaks bootc, and the TUXEDO
#  modules are built for the image kernel later anyway)
dnf5 -y upgrade --refresh --exclude='kernel*'

dnf5 -y swap mesa-va-drivers mesa-va-drivers-freeworld

# ffmpeg-free -> ffmpeg is RPM Fusion's documented swap; --allowerasing is only
# needed to replace the *-free libraries. The guard below catches collateral damage.
dnf5 -y swap ffmpeg-free ffmpeg --allowerasing

dnf5 -y install --setopt=install_weak_deps=False \
    gstreamer1-plugins-bad-freeworld \
    gstreamer1-plugins-ugly \
    gstreamer1-plugin-libav \
    libdvdcss

rpm -q ffmpeg mesa-va-drivers-freeworld
bash "${CTX}/build_files/check-desktop.sh"
