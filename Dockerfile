FROM node:22-bookworm-slim AS dependencies
WORKDIR /app
COPY package.json package-lock.json ./
COPY vendor vendor
RUN npm ci --ignore-scripts
FROM dependencies AS build
COPY . .
RUN npm run build
FROM dependencies AS migrate
COPY migrations migrations
COPY seed seed
COPY scripts scripts
USER node
CMD ["node","scripts/migrate.mjs"]
FROM node:22-bookworm-slim AS runtime
WORKDIR /app
COPY --from=build --chown=node:node /app/.output .output
USER node
EXPOSE 3000
ENV HOST=0.0.0.0 PORT=3000
CMD ["node",".output/server/index.mjs"]
