# --- Build stage ---
FROM node:20-slim AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
# When built inside docker-compose, the backend is reachable at
# http://backend:3001, but the browser needs a URL it can reach itself —
# nginx below proxies /api to the backend container so relative /api
# calls from the browser just work.
RUN npm run build

# --- Serve stage ---
FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
