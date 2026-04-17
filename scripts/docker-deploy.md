# ===========================================
# Docker Compose 部署方案
# 适用于想要容器化部署的用户
# ===========================================

# 1. 在服务器安装 Docker
curl -fsSL https://get.docker.com | sh

# 2. 创建 docker-compose.yml
cat > docker-compose.yml << 'EOF'
version: '3.8'

services:
  app:
    build: .
    ports:
      - "9091:9091"
      - "9092:9092"
    environment:
      - NODE_ENV=production
      - PORT=9091
      - SUPABASE_URL=${SUPABASE_URL}
      - SUPABASE_ANON_KEY=${SUPABASE_ANON_KEY}
      - SUPABASE_SERVICE_ROLE_KEY=${SUPABASE_SERVICE_ROLE_KEY}
    restart: always
    networks:
      - app-network

  web:
    image: nginx:alpine
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./dist:/usr/share/nginx/html:ro
      - ./nginx.conf:/etc/nginx/conf.d/default.conf:ro
    depends_on:
      - app
    restart: always
    networks:
      - app-network

networks:
  app-network:
    driver: bridge
EOF

# 3. 创建 nginx.conf
cat > nginx.conf << 'EOF'
server {
    listen 80;
    server_name _;
    root /usr/share/nginx/html;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    location /api {
        proxy_pass http://app:9091;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }

    location /ws {
        proxy_pass http://app:9092;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
    }
}
EOF

# 4. 创建 Dockerfile
cat > Dockerfile << 'EOF'
FROM node:18-slim

WORKDIR /app

# 安装依赖
COPY package.json pnpm-lock.yaml ./
RUN npm install -g pnpm && pnpm install

# 复制源代码
COPY . .

# 构建
RUN cd server && pnpm build

# 暴露端口
EXPOSE 9091 9092

# 启动命令
CMD ["sh", "-c", "cd server && node dist/index.js"]
EOF

# 5. 创建环境变量文件
cat > .env << 'EOF'
SUPABASE_URL=your-supabase-url
SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-key
EOF

# 6. 部署命令
# 先构建前端并复制到 dist 目录
# cd client && npx expo export --platform web --output-dir ../dist && cd ..

# 启动服务
# docker-compose up -d
