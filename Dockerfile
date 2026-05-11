# Stage 1: Build
FROM node:22-alpine AS builder

WORKDIR /app

ARG VITE_API_BASE_URL
ARG VITE_SOCKET_URL
ENV VITE_API_BASE_URL=$VITE_API_BASE_URL
ENV VITE_SOCKET_URL=$VITE_SOCKET_URL

RUN npm install -g pnpm

COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile

COPY . .
RUN printf "VITE_API_BASE_URL=%s\nVITE_SOCKET_URL=%s\n" "$VITE_API_BASE_URL" "$VITE_SOCKET_URL" > .env
RUN pnpm build

# Stage 2: Serve with nginx
FROM docker.io/nginx:alpine

COPY --from=builder /app/dist /usr/share/nginx/html

# Install nginx-prometheus-exporter
ARG EXPORTER_VERSION=1.3.0
RUN wget -qO /tmp/exporter.tar.gz \
      https://github.com/nginx/nginx-prometheus-exporter/releases/download/v${EXPORTER_VERSION}/nginx-prometheus-exporter_${EXPORTER_VERSION}_linux_amd64.tar.gz && \
    tar -xzf /tmp/exporter.tar.gz -C /usr/local/bin nginx-prometheus-exporter && \
    rm /tmp/exporter.tar.gz

# SPA fallback + stub_status endpoint for the exporter
RUN printf 'server {\n\
    listen 80;\n\
    server_name _;\n\
    root /usr/share/nginx/html;\n\
    index index.html;\n\
    location / {\n\
        try_files $uri $uri/ /index.html;\n\
    }\n\
    location /stub_status {\n\
        stub_status;\n\
        allow 127.0.0.1;\n\
        deny all;\n\
    }\n\
}\n' > /etc/nginx/conf.d/default.conf

# Startup script: launch nginx + exporter
RUN printf '#!/bin/sh\n\
nginx -g "daemon off;" &\n\
/usr/local/bin/nginx-prometheus-exporter \\\n\
  --nginx.scrape-uri=http://127.0.0.1/stub_status \\\n\
  --web.listen-address=:9113\n\
' > /start.sh && chmod +x /start.sh

EXPOSE 80 9113

CMD ["/start.sh"]
