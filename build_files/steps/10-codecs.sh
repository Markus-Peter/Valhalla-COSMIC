#!/usr/bin/bash
# Full multimedia codecs + AMD hardware video decoding (Fedora only ships the
# patent-free subsets). Bluefin used to provide these.
set -euxo pipefail

# Mesa first: swapping it after ffmpeg makes dnf drop ffmpeg again.
dnf5 -y swap mesa-va-drivers mesa-va-drivers-freeworld --allowerasing
dnf5 -y swap ffmpeg-free ffmpeg --allowerasing

dnf5 -y install --allowerasing --setopt=install_weak_deps=False \
    ffmpeg \
    gstreamer1-plugins-bad-freeworld \
    gstreamer1-plugins-ugly \
    gstreamer1-plugin-libav \
    libdvdcss

rpm -q ffmpeg mesa-va-drivers-freeworld
