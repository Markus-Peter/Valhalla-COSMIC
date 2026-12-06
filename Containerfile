# Valhalla COSMIC – Fedora COSMIC Atomic + TUXEDO drivers/TCC + dev & agentic tooling
ARG FEDORA_VERSION=45

# Build context: the repo, mounted into the build step (not copied into the image)
FROM scratch AS ctx
COPY . /

FROM quay.io/fedora-ostree-desktops/cosmic-atomic:${FEDORA_VERSION}

ARG FEDORA_VERSION
LABEL org.opencontainers.image.title="valhalla-cosmic" \
      org.opencontainers.image.description="Fedora COSMIC Atomic with TUXEDO drivers + TCC, dev and agentic tooling" \
      org.opencontainers.image.source="https://github.com/Markus-Peter/Valhalla-COSMIC" \
      containers.bootc="1"

ARG IMAGE_NAME=valhalla-cosmic
ARG IMAGE_VENDOR=markus-peter

RUN --mount=type=bind,from=ctx,source=/,target=/ctx \
    --mount=type=cache,dst=/var/cache/libdnf5 \
    --mount=type=tmpfs,dst=/tmp \
    --mount=type=secret,id=GITHUB_TOKEN \
    IMAGE_NAME="${IMAGE_NAME}" IMAGE_VENDOR="${IMAGE_VENDOR}" \
    /ctx/build_files/build.sh

RUN bootc container lint
