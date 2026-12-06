#!/usr/bin/bash
# TUXEDO drivers + Control Center.
#
# The tuxedo-drivers RPM only ships DKMS *source*. DKMS normally compiles on the
# user's machine after install, which cannot work on an atomic system (/usr is
# read-only) – that is why v1 had TCC running with no driver loaded.
# Here we compile the modules during the image build, against the exact kernel
# that ships in this image, so they are part of the image and load on boot.
set -euxo pipefail

# Kernel that is in the image (not the one of the build machine!)
KVER=$(rpm -q kernel-core --qf '%{VERSION}-%{RELEASE}.%{ARCH}\n' | tail -n1)
echo "Image kernel: ${KVER}"

# Matching headers. Usually in the Fedora repos; if the image kernel is newer
# than what the mirrors have, fetch it from Koji.
if ! dnf5 -y install "kernel-devel-${KVER}"; then
    KV=${KVER%%-*}; KR=${KVER#*-}; KR=${KR%.x86_64}
    dnf5 -y install "https://kojipkgs.fedoraproject.org/packages/kernel/${KV}/${KR}/x86_64/kernel-devel-${KVER}.rpm"
fi

dnf5 -y install dkms

# Install the driver source WITHOUT its scriptlets – they would try to build
# for the build machine's running kernel (uname -r), which is wrong here.
dnf5 -y install --setopt=tsflags=noscripts tuxedo-drivers

DRV_VER=$(rpm -q tuxedo-drivers --qf '%{VERSION}')
SRC_DIR=$(ls -d /usr/src/tuxedo-drivers-* | head -n1)
DKMS_VER=${SRC_DIR##*/tuxedo-drivers-}
echo "tuxedo-drivers ${DRV_VER}, DKMS source ${SRC_DIR}"

dkms add     -m tuxedo-drivers -v "${DKMS_VER}" || true
dkms build   -m tuxedo-drivers -v "${DKMS_VER}" -k "${KVER}"
dkms install -m tuxedo-drivers -v "${DKMS_VER}" -k "${KVER}" --force

depmod -a "${KVER}"

# Sanity check: the main modules must exist for the image kernel
for m in tuxedo_keyboard tuxedo_io; do
    modinfo -k "${KVER}" "${m}" >/dev/null || { echo "Module ${m} missing for ${KVER}"; exit 1; }
done
find "/usr/lib/modules/${KVER}" -name 'tuxedo*' -o -name 'uniwill*' -o -name 'clevo*' | sort

# DKMS bookkeeping lives in /var and is useless on the installed system
rm -rf /var/lib/dkms

# TUXEDO Control Center (installs into /opt – handled in 60-system.sh)
dnf5 -y install tuxedo-control-center

# The headers were only needed for the module build. Remove ONLY this package:
# a normal "dnf remove" would also remove dkms and tuxedo-drivers, whose
# uninstall scriptlet deletes the modules we just built.
rpm -e --nodeps "kernel-devel-${KVER}"

# Nothing should try to rebuild modules at boot
systemctl disable dkms.service 2>/dev/null || true

rpm -q tuxedo-control-center tuxedo-drivers
