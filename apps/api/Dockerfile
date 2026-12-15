FROM node:22-alpine AS base
WORKDIR /app

COPY package.json package-lock.json ./
COPY apps/api/package.json ./apps/api/package.json

RUN npm ci --workspace=apps/api --include-workspace-root

COPY apps/api ./apps/api

RUN npm run prisma:generate --workspace=apps/api
RUN npm run build --workspace=apps/api

ENV NODE_ENV=production
EXPOSE 4000

CMD ["node", "apps/api/dist/main.js"]
