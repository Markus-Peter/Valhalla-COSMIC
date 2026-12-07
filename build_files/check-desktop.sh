#!/usr/bin/bash
# Fails the build if any core part of the desktop has gone missing.
# Package swaps/removals can silently take COSMIC down with them.
set -euo pipefail

CORE=(
    cosmic-session cosmic-comp cosmic-greeter cosmic-settings cosmic-panel
    cosmic-launcher cosmic-files cosmic-term cosmic-store cosmic-bg cosmic-monitor
    xdg-desktop-portal-cosmic greetd
    firefox
    mesa-dri-drivers mesa-vulkan-drivers
    NetworkManager pipewire flatpak bootc
)

missing=()
for p in "${CORE[@]}"; do
    rpm -q --whatprovides "${p}" >/dev/null 2>&1 || missing+=("${p}")
done

if ((${#missing[@]})); then
    echo "::error::Core desktop packages missing: ${missing[*]}"
    exit 1
fi
echo "Desktop check OK (${#CORE[@]} core packages present)"
