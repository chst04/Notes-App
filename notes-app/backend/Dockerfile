FROM node:20-slim
# Using the glibc-based "slim" image rather than alpine because
# better-sqlite3 ships prebuilt native bindings for glibc, avoiding a
# slow from-source compile (which alpine's musl libc would require).

WORKDIR /app

COPY package*.json ./
RUN npm ci --omit=dev

COPY src ./src
RUN mkdir -p /app/data

EXPOSE 3001
ENV PORT=3001
ENV DB_PATH=/app/data/notes.db

CMD ["node", "src/server.js"]
