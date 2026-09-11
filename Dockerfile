FROM node:16.20.2

WORKDIR /brainlife-lite

COPY package*.json /brainlife-lite/

RUN npm install --verbose

RUN mkdir -p /brainlife-lite/node_modules/.vite && chmod -R 777 /brainlife-lite/node_modules/.vite

COPY . /brainlife-lite

# CMD ["npm", "run", "dev", "--host"]

