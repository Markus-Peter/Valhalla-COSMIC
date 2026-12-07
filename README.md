# Valhalla COSMIC

An immutable (bootc / atomic) Fedora image for the **TUXEDO InfinityBook Pro AMD Gen10**:

- **Base:** Fedora COSMIC Atomic (COSMIC desktop + COSMIC greeter, no GNOME)
- **TUXEDO:** kernel modules built into the image at build time + TUXEDO Control Center
- **Codecs:** full ffmpeg + AMD hardware video decoding (RPM Fusion)
- **Coding & agentic:** VS Code, Claude desktop, Node, uv, gh, ripgrep, compilers, Rust/COSMIC dev libraries, wtype
- **Gaming:** Steam (native RPM, 32-bit Mesa included), GameMode, MangoHud
- **Containers & VMs:** Docker CE, Podman, Distrobox, virt-manager/libvirt
- **Local AI:** llama.cpp (Vulkan) + on-demand Ollama / Open WebUI / LiteLLM containers
- Nautilus as file manager, Dropbox, Tailscale, restic + rclone, HP printing

The full decided package list lives in the Claude project doc `valhallalinux-package-list.md`.

## Repository layout

| Path | What |
|---|---|
| `Containerfile` | Base image + runs the build steps |
| `build_files/steps/00-repos.sh` | TUXEDO, RPM Fusion, VS Code, Docker, Tailscale repos |
| `build_files/steps/10-codecs.sh` | Full codecs, `mesa-va-drivers-freeworld` |
| `build_files/steps/20-packages.sh` | All RPM packages (one list) |
| `build_files/steps/30-tuxedo.sh` | Builds the TUXEDO kernel modules for the image kernel, installs TCC |
| `build_files/versions.env` | Pinned versions + checksums (llama.cpp, Nerd Fonts). Bump a version and its sha256 together |
| `build_files/steps/40-github-apps.sh` | Nerd Fonts, llama.cpp (upstream's Vulkan build; Fedora's package pulls in 4.8 GiB of ROCm) – all pinned; Claude desktop from its latest release |
| `build_files/steps/60-system.sh` | `/opt` relocation, services, signing policy, branding (no Fedora logos, os-release says Valhalla COSMIC, based on Fedora) |
| `build_files/steps/65-boot.sh` | Boot look: GRUB menu (Valhalla logo, bigger fonts, 7 s) and boot splash; `valhalla-grub-sync` writes it to `/boot` at every boot |
| `system_files/` | Files copied 1:1 into the image (`/etc`, `/usr`) |
| `.github/workflows/build.yml` | Builds, pushes to `ghcr.io`, signs; daily rebuild |

## Live ISO (try from USB, then install)

**Download:** [Actions → Build Live ISO](../../actions/workflows/build-iso.yml) → newest green run → **Artifacts** → `valhalla-cosmic-iso` (zip with the `.iso` and a checksum). You must be logged in to GitHub to download artifacts.

- Built monthly (2nd of the month) and on demand via **Run workflow** on that page. Each ISO is kept for 35 days.
- Write it to a USB stick (e.g. Fedora Media Writer, or `sudo dd if=valhalla-cosmic-*.iso of=/dev/sdX bs=4M status=progress oflag=sync`).
- Boot the stick → full Valhalla COSMIC desktop running from USB, nothing on the disk changes.
- **Install to disk** (Anaconda) installs `ghcr.io/markus-peter/valhalla-cosmic:latest` – needs internet during install. Afterwards turn on signature checks:
  `sudo bootc switch --enforce-container-sigpolicy ghcr.io/markus-peter/valhalla-cosmic:latest`
- Secure Boot must be off (the TUXEDO modules aren't signed with a trusted key).

## One-time setup: image signing

```bash
# on your laptop, in a clone of this repo
cosign generate-key-pair        # press Enter twice for an empty password
gh secret set SIGNING_SECRET < cosign.key
git add cosign.pub && git commit -m "Add cosign public key" && git push
rm cosign.key                   # or keep it somewhere safe – never commit it
```

Without the secret the image still builds, it is just unsigned.

## Switching your laptop to this image

```bash
# 1st time: unverified (your current system doesn't know the new key yet)
sudo bootc switch ghcr.io/markus-peter/valhalla-cosmic:latest
systemctl reboot

# after the first boot, once cosign.pub is in the image: switch to the signed ref
sudo bootc switch --enforce-container-sigpolicy ghcr.io/markus-peter/valhalla-cosmic:latest
```

Your previous deployment stays available in the boot menu for rollback (`sudo bootc rollback`).

**Test in a VM first** (virt-manager): create a VM from the Fedora COSMIC Atomic ISO, then `bootc switch` inside it.

## After the first boot

- Reboot once more after creating your user, so it's added to the `docker` and `libvirt` groups.
- Check the TUXEDO drivers: `lsmod | grep -i tuxedo` (should list modules) and open TUXEDO Control Center.
- Local AI: `sudo systemctl start ollama open-webui` → http://127.0.0.1:3000
- LiteLLM: `sudo cp /etc/litellm/litellm.env.example /etc/litellm/litellm.env`, add keys, `sudo chmod 600 …`, `sudo systemctl start litellm`
- Per user (outside the image): `rustup`, Hermes Agent, LM Studio, Flatpaks (Thunderbird, office suite)

## Updates

The image rebuilds daily. Your laptop downloads updates in the background and applies them on the next reboot (`rpm-ostreed-automatic`, policy `stage`). Manually: `sudo bootc upgrade`.

## Taken over from Valhalla-Hyprland-Tuxedo (2026-12-07) – what to test

Same code as in the Hyprland build, minus everything that belongs to its desktop (icon set, screensaver, Omarchy menu).

| What | Test after `sudo bootc upgrade` and a reboot |
|---|---|
| GRUB menu | Valhalla logo, large font, "Starting in 7 s". `systemctl status valhalla-grub-sync` is green. For Fedora's look: delete `/boot/grub2/custom.cfg` and disable that service |
| Boot splash | Valhalla logo in white with the spinner under it, no Fedora logo |
| No Fedora logos | `rpm -q generic-logos` is installed, `rpm -q fedora-logos` is not; Settings › About and `fastfetch` say "Valhalla COSMIC … (based on Fedora)" |
| No ROCm | `rpm -qa \| grep -i rocm` prints nothing |
| llama.cpp | `llama-server --version`; `llama-cli --list-devices` lists the Radeon (empty in a VM without GPU) |
| Claude Code | app launcher: "Install Claude Code" opens a terminal and runs the official installer (`valhalla-install-ai-cli claude`; `opencode` also works) |
| Fonts | terminal fonts as before |

## Staged 2026-12-07 for the next daily build – what to test

| What | Test |
|---|---|
| ydotool + Handy gone | `rpm -q ydotool handy` says both are not installed; `systemctl status ydotool` doesn't exist. `wtype` is still there |
| Steam (native) | starts from the launcher, logs in, installs and runs a game (Proton too). `rpm -q steam mesa-vulkan-drivers.i686` both installed |
| GameMode, MangoHud | Steam launch options `gamemoderun mangohud %command%`: overlay shows, `gamemoded -s` says active while the game runs |
| Flathub instead of Fedora's Flatpaks | after the first boot with network: `systemctl status valhalla-flathub` succeeded; `flatpak remotes` shows flathub, fedora disabled; `flatpak list --app --columns=application,origin` shows flathub as origin. VLC (Flathub) plays H.264 videos |
| New icons | Steam (rune wheel), Brave (lion helm), Zen Browser (ensō with a gold sun) in every Valhalla colour; Zen/Brave once installed from the store |

If the new image misbehaves: `sudo bootc rollback` and reboot brings the previous one back.
