FROM node:22-bookworm-slim

ARG UID=1000
ARG GID=1000

RUN apt-get update && apt-get install -y --no-install-recommends ca-certificates curl && rm -rf /var/lib/apt/lists/* \
 && groupmod -o -g "${GID}" node \
 && usermod -o -u "${UID}" -g "${GID}" node \
 && mkdir -p /work /work/node_modules \
 && chown -R node:node /work

WORKDIR /work
USER node
