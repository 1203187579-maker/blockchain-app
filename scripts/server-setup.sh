#!/bin/bash
# ========================================
# 服务器一键配置脚本 - wallet-app
# 运行方式: chmod +x setup.sh && ./setup.sh
# ========================================

set -e

echo "=========================================="
echo "  Wallet App 服务器环境配置"
echo "=========================================="

# 1. 更新系统
echo "[1/6] 更新系统..."
apt update && apt upgrade -y

# 2. 安装 Node.js 18
echo "[2/6] 安装 Node.js 18..."
curl -fsSL https://deb.nodesource.com/setup_18.x | bash -
apt install -y nodejs

# 3. 安装 PM2
echo "[3/6] 安装 PM2..."
npm install -g pm2

# 4. 安装 Nginx
echo "[4/6] 安装 Nginx..."
apt install -y nginx

# 5. 安装 Git
echo "[5/6] 安装 Git..."
apt install -y git

# 6. 安装 Docker (可选)
echo "[6/6] 安装 Docker..."
apt install -y docker.io docker-compose

# 验证安装
echo ""
echo "=========================================="
echo "  环境验证"
echo "=========================================="
echo "Node.js: $(node -v)"
echo "npm: $(npm -v)"
echo "PM2: $(pm2 -v | head -1)"
echo "Nginx: $(nginx -v 2>&1)"
echo "Git: $(git --version)"
echo ""
echo "配置完成！"
