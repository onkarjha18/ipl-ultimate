# IPL Ultimate Backend (Node.js + Express + Socket.IO)
# Build from repository root:
#   docker build -f backend/Dockerfile -t ipl-ultimate-backend .

FROM node:22-alpine AS runtime
WORKDIR /app

# Copy monorepo dependencies needed at runtime
COPY shared/ ./shared/
COPY database/seeds/starter_players.json ./database/seeds/starter_players.json
COPY backend/package*.json ./backend/

WORKDIR /app/backend
RUN npm ci --omit=dev

COPY backend/tsconfig.json ./
COPY backend/src/ ./src/

ENV NODE_ENV=production
ENV PORT=4000
EXPOSE 4000

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s \
  CMD wget -qO- http://127.0.0.1:${PORT}/api/health || exit 1

CMD ["npm", "start"]
