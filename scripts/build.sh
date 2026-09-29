#!/bin/bash
set -euo pipefail

docker-compose build ui
docker run --rm \
  -e NODE_OPTIONS=--max-old-space-size=4096 \
  -v "$(pwd):/brainlife-lite" \
  -v /brainlife-lite/node_modules \
  brainlife-lite_ui:latest \
  npm run build-no-check
