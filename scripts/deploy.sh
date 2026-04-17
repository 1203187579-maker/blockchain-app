#!/bin/bash

# ===========================================
# 一键部署脚本 - 适用于阿里云香港服务器
# ===========================================

set -e

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# 显示信息
echo_info() {
    echo -e "${GREEN}[INFO]${NC} $1"
}

echo_warn() {
    echo -e "${YELLOW}[WARN]${NC} $1"
}

echo_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# 检查是否为 root 用户
if [ "$EUID" -ne 0 ]; then
    echo_error "请使用 root 用户运行此脚本"
    exit 1
fi

# 获取脚本所在目录
DEPLOY_DIR="/var/www/app"
APP_NAME="wallet-app"

echo_info "=========================================="
echo_info "  开始一键部署 $APP_NAME"
echo_info "=========================================="

# ===========================================
# 1. 安装基础软件
# ===========================================
echo_info "1. 安装基础软件..."

# 更新系统
apt update && apt upgrade -y

# 安装 Node.js 18
curl -fsSL https://deb.nodesource.com/setup_18.x | bash -
apt-get install -y nodejs

# 安装 pnpm
npm install -g pnpm

# 安装 Git
apt-get install -y git

# 安装 PM2
npm install -g pm2

# 安装 Nginx
apt-get install -y nginx

# 安装 Certbot（用于 HTTPS）
apt-get install -y certbot python3-certbot-nginx

echo_info "基础软件安装完成"

# ===========================================
# 2. 创建应用目录
# ===========================================
echo_info "2. 创建应用目录..."

mkdir -p $DEPLOY_DIR
cd $DEPLOY_DIR

echo_info "应用目录: $DEPLOY_DIR"

# ===========================================
# 3. 上传代码
# ===========================================
echo_warn "3. 请将代码上传到 $DEPLOY_DIR"
echo_warn "可以通过以下方式："
echo_warn "  - SCP: scp -r ./your-project/* root@your-server:$DEPLOY_DIR/"
echo_warn "  - Git: git clone https://your-repo.git $DEPLOY_DIR"
echo_warn "  - FTP/SFTP 上传"
echo ""

read -p "代码已上传? (y/n): " confirm
if [ "$confirm" != "y" ]; then
    echo_error "请先上传代码后再运行此脚本"
    exit 1
fi

# ===========================================
# 4. 配置环境变量
# ===========================================
echo_info "4. 配置环境变量..."

if [ ! -f "$DEPLOY_DIR/server/.env" ]; then
    if [ -f "$DEPLOY_DIR/server/.env.example" ]; then
        cp $DEPLOY_DIR/server/.env.example $DEPLOY_DIR/server/.env
        echo_warn "已创建 .env 文件，请编辑: nano $DEPLOY_DIR/server/.env"
    else
        echo_warn "请手动创建 $DEPLOY_DIR/server/.env 文件"
    fi
fi

echo_info "请确保配置以下环境变量："
echo "  - SUPABASE_URL"
echo "  - SUPABASE_ANON_KEY"
echo "  - SUPABASE_SERVICE_ROLE_KEY"
echo "  - PORT (建议 9091)"
echo ""

# 等待用户确认配置完成
read -p "环境变量已配置? (y/n): " confirm
if [ "$confirm" != "y" ]; then
    echo_error "请先配置环境变量"
    exit 1
fi

# ===========================================
# 5. 安装依赖
# ===========================================
echo_info "5. 安装项目依赖..."

cd $DEPLOY_DIR

# 安装根目录依赖
pnpm install

# 安装服务端依赖
cd $DEPLOY_DIR/server
pnpm install

# 安装客户端依赖
cd $DEPLOY_DIR/client
npx expo install

echo_info "依赖安装完成"

# ===========================================
# 6. 构建项目
# ===========================================
echo_info "6. 构建项目..."

# 构建服务端
cd $DEPLOY_DIR/server
pnpm build

# 构建客户端
cd $DEPLOY_DIR/client
npx expo export --platform web --output-dir ../dist

echo_info "项目构建完成"

# ===========================================
# 7. 配置 Nginx
# ===========================================
echo_info "7. 配置 Nginx..."

# 获取服务器IP
SERVER_IP=$(curl -s ifconfig.me || echo "your-server-ip")

cat > /etc/nginx/sites-available/$APP_NAME << EOF
server {
    listen 80;
    server_name $SERVER_IP;
    root $DEPLOY_DIR/dist;
    index index.html;

    # Gzip 压缩
    gzip on;
    gzip_types text/plain text/css application/json application/javascript text/xml application/xml;

    # 前端路由
    location / {
        try_files \$uri \$uri/ /index.html;
    }

    # API 代理
    location /api {
        proxy_pass http://127.0.0.1:9091;
        proxy_http_version 1.1;
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
    }

    # WebSocket 代理 (用于实时功能)
    location /ws {
        proxy_pass http://127.0.0.1:9092;
        proxy_http_version 1.1;
        proxy_set_header Upgrade \$http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host \$host;
    }
}
EOF

# 启用站点
ln -sf /etc/nginx/sites-available/$APP_NAME /etc/nginx/sites-enabled/

# 测试 Nginx 配置
nginx -t

# 重载 Nginx
systemctl reload nginx

echo_info "Nginx 配置完成"

# ===========================================
# 8. 启动服务
# ===========================================
echo_info "8. 启动服务..."

# 停止旧进程（如果存在）
pm2 delete $APP_NAME-server 2>/dev/null || true

# 启动后端服务
cd $DEPLOY_DIR/server
pm2 start dist/index.js --name "$APP_NAME-server"

# 保存 PM2 配置
pm2 save

# 设置开机自启
pm2 startup

echo_info "服务启动完成"

# ===========================================
# 9. 开放防火墙端口
# ===========================================
echo_info "9. 配置防火墙..."

ufw allow 80/tcp
ufw allow 443/tcp
ufw allow 9091/tcp
ufw allow 9092/tcp

echo_info "防火墙配置完成"

# ===========================================
# 10. 显示部署结果
# ===========================================
echo ""
echo_info "=========================================="
echo_info "  部署完成!"
echo_info "=========================================="
echo ""
echo_info "访问地址: http://$SERVER_IP"
echo ""
echo_info "常用命令:"
echo "  查看服务状态: pm2 status"
echo "  查看日志: pm2 logs $APP_NAME-server"
echo "  重启服务: pm2 restart $APP_NAME-server"
echo "  查看 Nginx 状态: systemctl status nginx"
echo ""
echo_info "后续步骤:"
echo "  1. 配置域名并修改 Nginx server_name"
echo "  2. 执行 certbot --nginx -d your-domain.com 启用 HTTPS"
echo "  3. 配置 Supabase 数据库连接"
echo ""
