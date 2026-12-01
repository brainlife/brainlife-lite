FROM node:22-bookworm-slim

WORKDIR /brainlife-lite

COPY package*.json /brainlife-lite/

# Cache cleaned in the same layer, or it stays in the image.
RUN npm ci && npm cache clean --force

RUN mkdir -p /brainlife-lite/node_modules/.vite && chmod -R 777 /brainlife-lite/node_modules/.vite

COPY . /brainlife-lite

# CMD ["npm", "run", "dev", "--host"]
