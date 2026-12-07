# Valhalla COSMIC – Fedora COSMIC Atomic + TUXEDO drivers/TCC + dev & agentic tooling
ARG FEDORA_VERSION=45

# Build context: the repo, mounted into the build step (not copied into the image)
FROM scratch AS ctx
COPY . /

# The Valhalla look, built outside the image: the COSMIC theme files (dark,
# light, two Constellations) generated with COSMIC's own theme code, and the
# Valhalla-Cursor theme. A failure here only skips that part (62-look.sh warns).
FROM registry.fedoraproject.org/fedora:${FEDORA_VERSION} AS look
COPY theme /theme
RUN dnf5 -y install --setopt=install_weak_deps=False cargo rust gcc git python3-pip librsvg2-tools \
    && mkdir -p /out \
    && { (cd /theme/themegen && cargo build --release \
          && ./target/release/valhalla-themegen /theme/builders/valhalla-dark.ron \
             /theme/builders/valhalla-light.ron /out) \
         || { echo "THEME BUILD FAILED"; touch /out/THEME_FAILED; }; } \
    && { (pip install --no-cache-dir clickgen && bash /theme/cursor/build-cursor.sh /out/icons) \
         || { echo "CURSOR BUILD FAILED"; touch /out/CURSOR_FAILED; }; }

FROM quay.io/fedora-ostree-desktops/cosmic-atomic:${FEDORA_VERSION}

ARG FEDORA_VERSION
LABEL org.opencontainers.image.title="valhalla-cosmic" \
      org.opencontainers.image.description="Fedora COSMIC Atomic with TUXEDO drivers + TCC, dev and agentic tooling" \
      org.opencontainers.image.source="https://github.com/Markus-Peter/Valhalla-COSMIC" \
      containers.bootc="1"

ARG IMAGE_NAME=valhalla-cosmic
ARG IMAGE_VENDOR=markus-peter

RUN --mount=type=bind,from=ctx,source=/,target=/ctx \
    --mount=type=bind,from=look,source=/out,target=/look \
    --mount=type=cache,dst=/var/cache/libdnf5 \
    --mount=type=tmpfs,dst=/tmp \
    --mount=type=secret,id=GITHUB_TOKEN \
    IMAGE_NAME="${IMAGE_NAME}" IMAGE_VENDOR="${IMAGE_VENDOR}" \
    /ctx/build_files/build.sh

RUN bootc container lint
