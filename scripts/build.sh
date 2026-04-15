#!/bin/bash

docker-compose build ui
docker run --rm -v `pwd`:/brainlife-lite -v /brainlife-lite/node_modules brainlife-lite_ui npm run build-no-check
