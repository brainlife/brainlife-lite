#!/bin/bash
set -euo pipefail

docker-compose down --rmi all --volumes --remove-orphans
