#!/bin/bash

# ===========================================
# 更新部署脚本 - 用于代码更新后快速部署
# ===========================================

set -e

DEPLOY_DIR="/var/www/app"
APP_NAME="wallet-app"

echo "[INFO] 开始更新部署..."

cd $DEPLOY_DIR

# 1. 拉取最新代码（如果使用 Git）
if [ -d ".git" ]; then
    echo "[INFO] 拉取最新代码..."
    git pull
fi

# 2. 安装新依赖
echo "[INFO] 安装依赖..."
pnpm install
cd $DEPLOY_DIR/server && pnpm install && cd ..
cd $DEPLOY_DIR/client && npx expo install && cd ..

# 3. 重新构建
echo "[INFO] 重新构建..."
cd $DEPLOY_DIR/server && pnpm build && cd ..
cd $DEPLOY_DIR/client && npx expo export --platform web --output-dir ../dist && cd ..

# 4. 重启服务
echo "[INFO] 重启服务..."
pm2 restart $APP_NAME-server

echo "[INFO] 更新完成!"
