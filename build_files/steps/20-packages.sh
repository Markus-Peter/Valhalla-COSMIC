#!/usr/bin/bash
# Everything from the package list (claude/valhallalinux-package-list.md).
# One package per line so diffs stay readable.
set -euxo pipefail

PACKAGES=(
    # --- Desktop & files ----------------------------------------------------
    nautilus
    nautilus-python
    gvfs gvfs-smb gvfs-mtp gvfs-afc gvfs-gphoto2 gvfs-nfs gvfs-fuse
    papers-nautilus papers-thumbnailer
    glycin-thumbnailer  # image (PNG/JPG/…) thumbnails in Nautilus
    ffmpegthumbnailer
    gnome-epub-thumbnailer
    gnome-disk-utility
    cosmic-monitor  # COSMIC's own system monitor

    # --- Apps ---------------------------------------------------------------
    code
    nautilus-dropbox
    mediawriter  # Fedora Media Writer (writes USB sticks via UDisks2)

    # --- Hardware -----------------------------------------------------------
    amd-gpu-firmware amd-ucode-firmware linux-firmware
    ddcutil i2c-tools
    xrandr  # TCC uses it for display settings in profiles
    solaar
    # guest tools, so the image itself can be tested inside a VM
    open-vm-tools qemu-guest-agent spice-vdagent spice-webdavd

    # --- AI / agentic -------------------------------------------------------
    nodejs nodejs-npm
    uv python3-pip
    # no ydotool (a root service that can type into any window) – dropped
    # with Handy on 2026-12-07; wtype stays for Wayland typing
    wtype wl-clipboard
    # llama-cpp is NOT here: Fedora builds it against ROCm (20 packages,
    # 4.8 GiB). llama.cpp comes from upstream's Vulkan build (40-github-apps.sh).
    onnxruntime vulkan-tools nvtop
    git git-lfs jq fzf fd-find glow gum just tmux fastfetch
    gh

    # --- Coding tools -------------------------------------------------------
    ripgrep
    gcc gcc-c++ make cmake
    btop
    jetbrains-mono-fonts-all cascadia-code-fonts
    git-credential-libsecret
    ShellCheck
    direnv
    strace gdb
    attr  # setfattr: layer grouping for rechunking
    sqlite

    # --- Rust / COSMIC applet development libraries -------------------------
    pkgconf-pkg-config
    libxkbcommon-devel wayland-devel libinput-devel systemd-devel
    fontconfig-devel freetype-devel expat-devel openssl-devel mesa-libgbm-devel

    # --- Containers & VMs ---------------------------------------------------
    virt-manager libvirt qemu-kvm edk2-ovmf swtpm virt-viewer virt-install virtiofsd
    qemu-user-static
    virt-v2v guestfs-tools
    docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
    distrobox podman-tui podman-compose

    # --- Security, network, backup ------------------------------------------
    tailscale
    wireguard-tools NetworkManager-openvpn NetworkManager-openconnect
    clevis-luks clevis-pin-tpm2 tpm2-tools
    restic rclone
    samba-client

    # --- Printing -----------------------------------------------------------
    hplip
)

# Weak deps off: keeps GNOME/KDE extras that nautilus & co. "recommend" out of the image.
# --skip-unavailable: a renamed package must not kill the whole build; the check
# below lists anything that is missing so it shows up in the build log.
# ROCm stays out (Vulkan instead): excluded here, and 40-github-apps.sh fails
# the build if any of it got in. --skip-broken: a package that needs ROCm is
# skipped and shows up in the "not installed" warning below.
NOROCM=(--exclude='rocm*' --exclude='rocblas*' --exclude='rocsolver*' --exclude='rocsparse*'
    --exclude='rocrand*' --exclude='rocfft*' --exclude='hipblas*' --exclude='hipsolver*'
    --exclude=hipcc --exclude='miopen*' --exclude='migraphx*')
dnf5 -y install --setopt=install_weak_deps=False --skip-unavailable --skip-broken "${NOROCM[@]}" "${PACKAGES[@]}"

# Report missing packages (resolves names via provides, so e.g. "code" is fine)
MISSING=()
for p in "${PACKAGES[@]}"; do
    rpm -q --whatprovides "${p}" >/dev/null 2>&1 || MISSING+=("${p}")
done
if ((${#MISSING[@]})); then
    echo "::warning::Packages not installed: ${MISSING[*]}"
fi

# These are must-haves: fail the build if they are missing
for p in nautilus glycin-thumbnailer cosmic-monitor mediawriter code docker-ce virt-manager tailscale nodejs; do
    rpm -q --whatprovides "${p}" >/dev/null
done

# --- Steam (native), GameMode, MangoHud ---------------------------------------
# Native RPM from RPM Fusion nonfree, not the Flatpak (decided 2026-12-07; the
# same set is in all three Valhalla builds). Games run on the same kernel either
# way; native keeps Steam's 32-bit graphics libraries in the same image as the
# 64-bit ones, so they always match the driver. Steam updates its own client in
# ~/.local/share/Steam. Strict install: a missing piece fails the build.
GAMING=(steam gamemode mangohud
        mesa-dri-drivers.i686 mesa-vulkan-drivers.i686 vulkan-loader.i686)
dnf5 -y install --setopt=install_weak_deps=False "${NOROCM[@]}" "${GAMING[@]}"
rpm -q steam gamemode mangohud mesa-vulkan-drivers.i686
command -v steam >/dev/null
command -v gamemoderun >/dev/null

# Nautilus needs thumbnailers for previews: one for images, one for videos
grep -lq 'image/png' /usr/share/thumbnailers/*.thumbnailer || { echo "::error::no image thumbnailer"; exit 1; }
grep -lq 'video/mp4' /usr/share/thumbnailers/*.thumbnailer || { echo "::error::no video thumbnailer"; exit 1; }

# Power management: tuned-ppd stays – cosmic-settings depends on it (removing it
# removes COSMIC's settings app). TCC takes over power profiles while tccd runs.

bash "${CTX}/build_files/check-desktop.sh"
