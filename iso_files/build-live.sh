#!/usr/bin/bash
# Turns the Valhalla COSMIC image into a bootable live system for Titanoboa
# ("Container-native ISO contract"): live-boot packages, a live initramfs,
# /usr/lib/bootc-image-builder/iso.yaml, and the Anaconda installer.
set -euxo pipefail

IMAGE="ghcr.io/markus-peter/valhalla-cosmic:latest"
LABEL="Valhalla-COSMIC"          # ISO volume label, must match root=live:CDLABEL=

# Never touch the kernel (same rule as the main build)
NOKERNEL=(--setopt=install_weak_deps=False
          --exclude=kernel --exclude=kernel-core --exclude='kernel-modules*')

mkdir -p /var/opt /var/tmp
dnf5 -y install "${NOKERNEL[@]}" \
    dracut-live livesys-scripts grub2-efi-x64-cdboot xorriso isomd5sum cpio \
    anaconda-live libblockdev-btrfs

# --- Live session -----------------------------------------------------------
if [[ -f /etc/sysconfig/livesys ]]; then
    sed -i 's/^#\?livesys_session=.*/livesys_session="cosmic"/' /etc/sysconfig/livesys
    grep -q '^livesys_session=' /etc/sysconfig/livesys || echo 'livesys_session="cosmic"' >> /etc/sysconfig/livesys
fi
systemctl enable livesys.service livesys-late.service 2>/dev/null || true
# The live session must not update itself in the background
systemctl disable rpm-ostreed-automatic.timer 2>/dev/null || true

# --- Live initramfs for the image kernel ------------------------------------
KVER=$(rpm -q kernel-core --qf '%{VERSION}-%{RELEASE}.%{ARCH}\n' | tail -n1)
dracut --force --no-hostonly --reproducible --zstd \
    --add "dmsquash-live dmsquash-live-autooverlay" \
    --kver "${KVER}" "/usr/lib/modules/${KVER}/initramfs.img"
ls -lh "/usr/lib/modules/${KVER}/initramfs.img"

# --- UEFI bootloader files where Titanoboa expects them ----------------------
# Packages installed in a bootc image never write /boot, and recent Fedora
# releases keep the EFI binaries somewhere under /usr (path varies). So unpack
# shim + GRUB completely, find the binaries by name, and lay out a standard
# UEFI boot tree in /boot/efi/EFI (which Titanoboa copies into the ISO).
EFIPKGS=(shim-x64 grub2-efi-x64 grub2-efi-x64-cdboot)
WORK=/tmp/efi-unpack
mkdir -p "${WORK}/rpms" "${WORK}/root"
dnf5 -y download --destdir="${WORK}/rpms" "${EFIPKGS[@]}"
for rpmfile in "${WORK}"/rpms/*.rpm; do
    echo "== ${rpmfile##*/}"
    rpm -qlp "${rpmfile}" | grep -iE '\.efi$' || echo "(no .efi files listed)"
    (cd "${WORK}/root" && rpm2cpio "${rpmfile}" | cpio -idmu --quiet)
done

find_efi() {   # $1 = file name (case-insensitive); prints first match
    find "${WORK}/root" -type f -iname "$1" | sort | head -n1
}
SHIM=$(find_efi shimx64.efi)
GRUB=$(find_efi grubx64.efi)
MM=$(find_efi mmx64.efi)
GCD=$(find_efi gcdx64.efi)
echo "shim: ${SHIM:-MISSING}"; echo "grub: ${GRUB:-MISSING}"
echo "mm:   ${MM:-MISSING}";   echo "gcd:  ${GCD:-MISSING}"
test -n "${SHIM}" && test -n "${GRUB}" && test -n "${GCD}"

rm -rf /boot/efi/EFI
install -Dm644 "${SHIM}" /boot/efi/EFI/BOOT/BOOTX64.EFI
install -Dm644 "${GRUB}" /boot/efi/EFI/BOOT/grubx64.efi
install -Dm644 "${SHIM}" /boot/efi/EFI/fedora/shimx64.efi
install -Dm644 "${GRUB}" /boot/efi/EFI/fedora/grubx64.efi
install -Dm644 "${GCD}"  /boot/efi/EFI/fedora/gcdx64.efi
if [[ -n "${MM}" ]]; then
    install -Dm644 "${MM}" /boot/efi/EFI/BOOT/mmx64.efi
    install -Dm644 "${MM}" /boot/efi/EFI/fedora/mmx64.efi
fi
rm -rf "${WORK}"

echo "EFI files for the ISO:"
find /boot/efi/EFI -type f | sort
test -f /boot/efi/EFI/BOOT/BOOTX64.EFI
test -f /boot/efi/EFI/fedora/gcdx64.efi

# --- Boot menu for Titanoboa -------------------------------------------------
mkdir -p /usr/lib/bootc-image-builder
cat > /usr/lib/bootc-image-builder/iso.yaml <<EOF
label: "${LABEL}"
grub2:
  default: 0
  timeout: 10
  entries:
    - name: "Valhalla COSMIC Live"
      linux: "/images/pxeboot/vmlinuz quiet rhgb root=live:CDLABEL=${LABEL} enforcing=0 rd.live.image"
      initrd: "/images/pxeboot/initrd.img"
    - name: "Valhalla COSMIC Live (Basic Graphics)"
      linux: "/images/pxeboot/vmlinuz quiet rhgb root=live:CDLABEL=${LABEL} enforcing=0 rd.live.image nomodeset"
      initrd: "/images/pxeboot/initrd.img"
EOF
cat /usr/lib/bootc-image-builder/iso.yaml

# --- Installer: install the container image, not a copy of the live system ---
# Needs internet during install. Signature checks are switched on afterwards:
#   sudo bootc switch --enforce-container-sigpolicy ghcr.io/markus-peter/valhalla-cosmic:latest
mkdir -p /usr/share/anaconda
cat > /usr/share/anaconda/interactive-defaults.ks <<EOF
ostreecontainer --url=${IMAGE} --transport=registry --no-signature-verification
EOF

dnf5 clean all
