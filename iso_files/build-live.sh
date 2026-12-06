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
# Packages installed in a bootc image never write their /boot files (bootc keeps
# /boot empty), and where Fedora stores the EFI binaries instead changes between
# releases. So unpack shim + GRUB straight from their RPMs into /boot/efi/EFI.
EFIPKGS=(shim-x64 grub2-efi-x64 grub2-efi-x64-cdboot)
mkdir -p /tmp/efi-rpms /boot/efi/EFI
dnf5 -y download --destdir=/tmp/efi-rpms "${EFIPKGS[@]}"
for rpmfile in /tmp/efi-rpms/*.rpm; do
    echo "Unpacking EFI files from ${rpmfile##*/}"
    (cd / && rpm2cpio "${rpmfile}" | cpio -idmu --quiet './boot/efi/*')
done
rm -rf /tmp/efi-rpms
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
