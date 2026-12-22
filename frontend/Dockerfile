# Next.js front of slc.kg. WordPress stays behind it (LEGACY_ORIGIN) for everything not migrated yet.
# Build:  docker build -t slc-frontend .
# Run:    docker run -p 3000:3000 -e LEGACY_ORIGIN=http://wordpress:80 slc-frontend

FROM node:24-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

FROM node:24-alpine AS build
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
ENV NEXT_TELEMETRY_DISABLED=1
# The WordPress origin is needed at build time too (rewrites are compiled into the build).
ARG LEGACY_ORIGIN=http://wordpress
ENV LEGACY_ORIGIN=${LEGACY_ORIGIN}
# Public address for canonical/OG tags and share links.
ARG NEXT_PUBLIC_SITE_URL=https://slc.kg
ENV NEXT_PUBLIC_SITE_URL=${NEXT_PUBLIC_SITE_URL}
RUN npm run build

FROM node:24-alpine AS run
WORKDIR /app
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 PORT=3000 HOSTNAME=0.0.0.0
# src/proxy.ts reads it at run time too ("none": no WordPress behind).
ARG LEGACY_ORIGIN=http://wordpress
ENV LEGACY_ORIGIN=${LEGACY_ORIGIN}
RUN addgroup -S app && adduser -S app -G app
COPY --from=build --chown=app:app /app/.next/standalone ./
COPY --from=build --chown=app:app /app/.next/static ./.next/static
COPY --from=build --chown=app:app /app/public ./public
USER app
EXPOSE 3000
CMD ["node", "server.js"]
