#!/usr/bin/env bash
set -euo pipefail

SITE_ROOT=/var/www/math-tutor
API_ROOT=/opt/math-tutor-api
NGINX_SITE=/etc/nginx/sites-available/math-tutor
RELEASE_DIR=/tmp/math-tutor-release

export DEBIAN_FRONTEND=noninteractive

if ! command -v nginx >/dev/null 2>&1; then
  apt-get update
  apt-get install -y nginx
fi
if ! command -v node >/dev/null 2>&1; then
  apt-get update
  apt-get install -y nodejs
fi

rm -rf "$RELEASE_DIR"
mkdir -p "$RELEASE_DIR"
tar -xzf /tmp/math-tutor-dist.tgz -C "$RELEASE_DIR"

mkdir -p "$SITE_ROOT"
rm -rf "$SITE_ROOT"/*
cp -a "$RELEASE_DIR/dist/." "$SITE_ROOT/"

mkdir -p "$API_ROOT/server"
cp -a "$RELEASE_DIR/server/api-server.mjs" "$API_ROOT/server/api-server.mjs"
cp -a "$RELEASE_DIR/package.json" "$API_ROOT/package.json"

if [ ! -f /etc/math-tutor.env ]; then
  cat > /etc/math-tutor.env <<'EOF'
PORT=3010
MATH_TUTOR_DIST=/var/www/math-tutor
DEEPSEEK_MODEL=deepseek-v4-flash
DEEPSEEK_API_BASE=https://api.deepseek.com
DEEPSEEK_API_KEY=
EOF
  chmod 600 /etc/math-tutor.env
fi

# 每次部署都更新 DEEPSEEK_API_KEY (如果客户端上传了 key 文件)
if [ -f /tmp/deepseek_key ]; then
  KEY_VALUE=$(tr -d '\n\r ' < /tmp/deepseek_key)
  if [ -n "$KEY_VALUE" ]; then
    if grep -q '^DEEPSEEK_API_KEY=' /etc/math-tutor.env; then
      sed -i "s|^DEEPSEEK_API_KEY=.*|DEEPSEEK_API_KEY=${KEY_VALUE}|" /etc/math-tutor.env
    else
      echo "DEEPSEEK_API_KEY=${KEY_VALUE}" >> /etc/math-tutor.env
    fi
    chmod 600 /etc/math-tutor.env
  fi
  rm -f /tmp/deepseek_key
fi

cat > /etc/systemd/system/math-tutor-api.service <<EOF
[Unit]
Description=Math Tutor AI API
After=network-online.target
Wants=network-online.target

[Service]
Type=simple
WorkingDirectory=$API_ROOT
EnvironmentFile=/etc/math-tutor.env
ExecStart=/usr/bin/node $API_ROOT/server/api-server.mjs
Restart=always
RestartSec=3
User=root

[Install]
WantedBy=multi-user.target
EOF

systemctl daemon-reload
systemctl enable --now math-tutor-api
systemctl restart math-tutor-api

cat > "$NGINX_SITE" <<'EOF'
server {
    listen 80 default_server;
    listen [::]:80 default_server;

    server_name _;
    root /var/www/math-tutor;
    index index.html;

    location /api/ {
        proxy_pass http://127.0.0.1:3010/api/;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    location / {
        try_files $uri $uri/ /index.html;
    }

    location ~* \.(?:css|js|svg|png|jpg|jpeg|gif|webp|ico)$ {
        expires 30d;
        add_header Cache-Control "public, immutable";
        try_files $uri =404;
    }
}
EOF

rm -f /etc/nginx/sites-enabled/default
ln -sf "$NGINX_SITE" /etc/nginx/sites-enabled/math-tutor

nginx -t
systemctl enable --now nginx
systemctl reload nginx
