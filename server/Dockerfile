FROM node:24-bookworm-slim

RUN apt-get update \
    && apt-get install -y --no-install-recommends ca-certificates openssl \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app/server
COPY server/package.json server/package-lock.json server/prisma.config.ts ./
COPY server/prisma ./prisma
# Prisma's postinstall needs a URL for generation. It does not connect at build time.
RUN DATABASE_URL=postgresql://localhost/calendra npm ci

COPY server/tsconfig.json ./
COPY server/src ./src
COPY docs/openapi.yaml /app/docs/openapi.yaml
RUN npm run build

COPY server/docker-start.sh /app/docker-start.sh
USER node
EXPOSE 3000
CMD ["sh", "/app/docker-start.sh"]
