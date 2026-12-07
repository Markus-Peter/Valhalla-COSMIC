#!/usr/bin/bash
# Apps and fonts from GitHub releases: Handy, Claude desktop, Nerd Fonts,
# llama.cpp. Everything except Claude desktop is a pinned version with a
# checksum (build_files/versions.env).
set -euxo pipefail

# shellcheck source=../versions.env
source "${CTX}/build_files/versions.env"

# Use the build's GitHub token if provided (avoids API rate limits)
AUTH=()
if [[ -s /run/secrets/GITHUB_TOKEN ]]; then
    AUTH=(-H "Authorization: Bearer $(cat /run/secrets/GITHUB_TOKEN)")
fi
# ROCm must not come in as a dependency (see 20-packages.sh)
NOROCM=(--exclude='rocm*' --exclude='rocblas*' --exclude='rocsolver*' --exclude='rocsparse*'
    --exclude='rocrand*' --exclude='rocfft*' --exclude='hipblas*' --exclude='hipsolver*'
    --exclude=hipcc --exclude='miopen*' --exclude='migraphx*')

# --- Handy: offline speech-to-text (pinned, so fatal) -------------------------
HANDY_RPM="/tmp/Handy-${HANDY_VERSION}-1.x86_64.rpm"
curl -fsSL --retry 3 -o "${HANDY_RPM}" \
    "https://github.com/cjpais/Handy/releases/download/v${HANDY_VERSION}/Handy-${HANDY_VERSION}-1.x86_64.rpm"
echo "${HANDY_SHA256}  ${HANDY_RPM}" | sha256sum -c -
dnf5 -y install "${NOROCM[@]}" "${HANDY_RPM}"
rm -f "${HANDY_RPM}"

# --- Claude desktop (official app, repackaged by claude-desktop-debian) -----
# The latest release, on purpose: it gets a new one every few days. Not fatal:
# a renamed release file or a GitHub rate limit shouldn't cost a whole build.
claude_url=""
if curl -fsSL "${AUTH[@]}" "https://api.github.com/repos/aaddrick/claude-desktop-debian/releases/latest" > /tmp/release.json; then
    grep -oE '"browser_download_url": *"[^"]+"' /tmp/release.json > /tmp/release-urls.txt || true
    cut -d'"' -f4 /tmp/release-urls.txt > /tmp/release-assets.txt
    grep -E 'claude-desktop[^/]*x86_64\.rpm$' /tmp/release-assets.txt > /tmp/release-match.txt || true
    claude_url=$(sed -n 1p /tmp/release-match.txt)
fi
if [[ -n ${claude_url} ]]; then
    echo "Claude desktop: ${claude_url}"
    dnf5 -y install "${NOROCM[@]}" "${claude_url}" || echo "::warning::Claude desktop: install failed – not installed"
else
    echo "::warning::Claude desktop: no RPM found in the latest release – not installed"
fi

# --- Nerd Fonts (not packaged in Fedora; pinned release + checksum) -----------
nerd_font() {
    # $1 = font name, $2 = sha256 of its tar.xz
    curl -fsSL --retry 3 -o "/tmp/$1.tar.xz" \
        "https://github.com/ryanoasis/nerd-fonts/releases/download/v${NERD_FONTS_VERSION}/$1.tar.xz"
    echo "$2  /tmp/$1.tar.xz" | sha256sum -c -
    mkdir -p "/usr/share/fonts/nerd-fonts/$1"
    tar -xJf "/tmp/$1.tar.xz" -C "/usr/share/fonts/nerd-fonts/$1"
    rm -f "/tmp/$1.tar.xz"
}
nerd_font JetBrainsMono "${JETBRAINSMONO_NF_SHA256}"
nerd_font CascadiaCode "${CASCADIACODE_NF_SHA256}"
fc-cache -f /usr/share/fonts/nerd-fonts
bash "${CTX}/build_files/component.sh" nerd-fonts /usr/share/fonts/nerd-fonts

# --- llama.cpp: upstream's Vulkan build (pinned + checksum, so fatal) --------
# Fedora's llama-cpp is built against ROCm and pulls in 20 ROCm packages
# (4.8 GiB installed). Upstream's build needs only the Vulkan loader, Mesa and
# a few base libraries. Installed to /usr/lib/llama.cpp; the binaries find
# their libraries there through RUNPATH=$ORIGIN, /usr/bin links to each tool.
LLAMA_TGZ="llama-${LLAMACPP_BUILD}-bin-ubuntu-vulkan-x64.tar.gz"
curl -fsSL --retry 3 -o "/tmp/${LLAMA_TGZ}" \
    "https://github.com/ggml-org/llama.cpp/releases/download/${LLAMACPP_BUILD}/${LLAMA_TGZ}"
echo "${LLAMACPP_SHA256}  /tmp/${LLAMA_TGZ}" | sha256sum -c -
rm -rf /tmp/llama /usr/lib/llama.cpp
mkdir -p /tmp/llama
tar -xzf "/tmp/${LLAMA_TGZ}" -C /tmp/llama
mv "/tmp/llama/llama-${LLAMACPP_BUILD}" /usr/lib/llama.cpp
chown -R root:root /usr/lib/llama.cpp
for tool in /usr/lib/llama.cpp/llama-*; do
    if [[ -f ${tool} && -x ${tool} ]]; then
        ln -sf "${tool}" "/usr/bin/${tool##*/}"
    fi
done
echo "${LLAMACPP_BUILD}" > /usr/lib/llama.cpp/VERSION
rm -rf /tmp/llama "/tmp/${LLAMA_TGZ}"
# The system libraries it links against, by soname
dnf5 -y install --setopt=install_weak_deps=False "${NOROCM[@]}" 'libvulkan.so.1()(64bit)' \
    'libgomp.so.1()(64bit)' 'libssl.so.3()(64bit)' 'libcrypto.so.3()(64bit)' 'libz.so.1()(64bit)'
# Every library resolves, and the tools start
ldd /usr/lib/llama.cpp/llama-server /usr/lib/llama.cpp/*.so* > /tmp/llama-ldd.txt
if grep 'not found' /tmp/llama-ldd.txt; then
    echo "::error::llama.cpp: libraries missing (above)"; exit 1
fi
llama-server --version
llama-cli --version

# --- Result -------------------------------------------------------------------
rpm -qa > /tmp/rpm-all.txt
grep -i '^handy' /tmp/rpm-all.txt
grep -i '^claude-desktop' /tmp/rpm-all.txt || echo "::warning::Claude desktop is not installed"
# No ROCm in the image, whatever asked for it
grep -iE '^(rocm|rocblas|rocsolver|rocsparse|rocrand|rocfft|hipblas|hipsolver|hipcc|miopen|migraphx)' /tmp/rpm-all.txt > /tmp/rocm-installed.txt || true
if [[ -s /tmp/rocm-installed.txt ]]; then
    echo "::error::ROCm packages are in the image:"; cat /tmp/rocm-installed.txt; exit 1
fi
