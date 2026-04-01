# 打包说明

## 一、代码包清单

### 1.1 前端代码包 (client.tar.gz)
- 路径: `/releases/client.tar.gz`
- 内容: Expo React Native 前端源码
- 包含模块:
  - 登录/注册
  - 首页/行情
  - 钱包/资产
  - 质押
  - C2C交易
  - AI广场
  - 个人中心
  - KYC认证
  - 设置

### 1.2 后端代码包 (server.tar.gz)
- 路径: `/releases/server.tar.gz`
- 内容: Express.js API 源码
- 包含模块:
  - 用户认证
  - 钱包管理
  - 资产管理
  - 交易系统
  - 质押系统
  - C2C交易
  - AI广场
  - 管理后台API
  - 安全中间件

### 1.3 管理后台代码包 (admin.tar.gz)
- 路径: `/releases/admin.tar.gz`
- 内容: Vite + React + Ant Design 管理后台源码
- 包含模块:
  - 仪表盘
  - 用户管理
  - 资产管理
  - C2C管理
  - 质押管理
  - 行情管理
  - 系统设置

---

## 二、部署说明

### 2.1 前端部署

```bash
# 解压代码包
tar -xzvf client.tar.gz

# 安装依赖
cd client && npx expo install

# 开发运行
npx expo start

# Web构建
npx expo export:web

# Android构建（需要EAS账户）
eas build --platform android

# iOS构建（需要EAS账户和Apple开发者账号）
eas build --platform ios
```

### 2.2 后端部署

```bash
# 解压代码包
tar -xzvf server.tar.gz

# 安装依赖
cd server && pnpm install

# 构建
pnpm build

# 启动生产环境
NODE_ENV=production node dist/index.js

# 或使用PM2
pm2 start dist/index.js --name "api-server"
```

### 2.3 管理后台部署

```bash
# 解压代码包
tar -xzvf admin.tar.gz

# 安装依赖
cd admin && pnpm install

# 构建
pnpm build

# 部署到静态服务器
cp -r dist/* /var/www/admin/
```

---

## 三、APK 构建指南

### 3.1 环境准备

1. 安装 EAS CLI：
```bash
npm install -g eas-cli
```

2. 登录 Expo 账户：
```bash
eas login
```

3. 配置项目：
```bash
cd client
eas build:configure
```

### 3.2 构建 APK

```bash
# 构建 Android APK（预览版）
eas build --platform android --profile preview

# 构建 Android App Bundle（发布版）
eas build --platform android --profile production

# 构建 iOS（需要Apple开发者账号）
eas build --platform ios
```

### 3.3 eas.json 配置示例

```json
{
  "cli": {
    "version": ">= 13.0.0"
  },
  "build": {
    "development": {
      "developmentClient": true,
      "distribution": "internal"
    },
    "preview": {
      "distribution": "internal",
      "android": {
        "buildType": "apk"
      }
    },
    "production": {
      "android": {
        "buildType": "app-bundle"
      }
    }
  },
  "submit": {
    "production": {}
  }
}
```

### 3.4 下载 APK

构建完成后，可以从 Expo 控制台下载 APK：
https://expo.dev/accounts/[your-account]/projects/[project-name]/builds

---

## 四、环境变量配置

### 4.1 前端环境变量

创建 `client/.env` 文件：
```
EXPO_PUBLIC_BACKEND_BASE_URL=https://api.yourdomain.com
EXPO_PUBLIC_COZE_PROJECT_ID=your-project-id
```

### 4.2 后端环境变量

创建 `server/.env` 文件：
```
DATABASE_URL=postgresql://user:password@host:5432/database
JWT_SECRET=your-jwt-secret-key
SMTP_HOST=smtp.example.com
SMTP_USER=your-email@example.com
SMTP_PASS=your-email-password
```

---

## 五、数据库初始化

### 5.1 运行迁移

```bash
cd server
pnpm drizzle-push
```

### 5.2 初始化配置数据

```sql
-- 插入质押配置
INSERT INTO stake_config (id, stake_type, daily_rate, duration_days, min_amount, is_active)
VALUES 
  (gen_random_uuid(), 'flexible', 0.006, NULL, 100, true),
  (gen_random_uuid(), 'fixed_180', 0.008, 180, 1000, true),
  (gen_random_uuid(), 'fixed_360', 0.010, 360, 5000, true);

-- 插入系统配置
INSERT INTO system_config (id, config_key, config_value, description)
VALUES 
  (gen_random_uuid(), 'trade_fee_rate', '0.002', '交易手续费率'),
  (gen_random_uuid(), 'c2c_fee_rate', '0.05', 'C2C交易手续费率'),
  (gen_random_uuid(), 'c2c_trading_hours', '9-21', 'C2C交易时间段');
```

---

## 六、安全检查清单

- [x] 密码加密存储（bcrypt）
- [x] JWT Token 认证
- [x] Rate Limiting 防暴力破解
- [x] XSS 过滤
- [x] SQL 注入防护
- [x] CORS 配置
- [x] 安全头（Helmet）
- [x] 输入验证
- [x] 审计日志

---

**打包日期**: 2026-04-01
**版本**: 1.0.0
