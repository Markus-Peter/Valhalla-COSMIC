#!/usr/bin/bash
# Full multimedia codecs + AMD hardware video decoding (Fedora only ships the
# patent-free subsets). Bluefin used to provide these.
set -euxo pipefail

dnf5 -y swap ffmpeg-free ffmpeg --allowerasing
dnf5 -y swap mesa-va-drivers mesa-va-drivers-freeworld --allowerasing || \
    dnf5 -y install mesa-va-drivers-freeworld --allowerasing

dnf5 -y install --setopt=install_weak_deps=False \
    gstreamer1-plugins-bad-freeworld \
    gstreamer1-plugins-ugly \
    gstreamer1-plugin-libav \
    libdvdcss

rpm -q ffmpeg mesa-va-drivers-freeworld
