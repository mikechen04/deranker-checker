FROM node:20-slim

WORKDIR /app

# build the express api from the server folder
COPY server/package.json server/package-lock.json ./
RUN npm ci --omit=dev

COPY server/index.js server/osu.js ./

ENV NODE_ENV=production

CMD ["node", "index.js"]
