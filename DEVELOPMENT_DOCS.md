# 区块链钱包 + DeFi + C2C交易平台 开发文档

## 一、项目概述

### 1.1 项目简介
本项目是一个全栈区块链应用，包含：
- **移动端APP**：钱包管理、DeFi质押、C2C交易、AI社交广场
- **后端API**：Express.js RESTful API
- **Web管理后台**：Vite + React + Ant Design

### 1.2 技术栈

| 模块 | 技术栈 |
|------|--------|
| **移动端** | Expo 54 + React Native + react-native-sse |
| **后端** | Express.js + TypeScript |
| **数据库** | PostgreSQL (Drizzle ORM) |
| **管理后台** | Vite + React + Ant Design |
| **实时通信** | SSE (Server-Sent Events) |
| **邮件服务** | Nodemailer |

### 1.3 代币命名规范

| 代币符号 | 用途 |
|----------|------|
| **AI** | 平台治理代币，用于行情显示、交易、群组扩容、红包 |
| **GPU** | 平台功能代币，用于C2C交易和质押 |

---

## 二、目录结构

```
├── server/                     # 后端代码 (Express.js)
│   ├── src/
│   │   ├── index.ts            # Express 入口文件
│   │   ├── middleware/         # 中间件 (auth, security)
│   │   ├── routes/             # API 路由
│   │   │   ├── admin.ts        # 管理后台 API
│   │   │   ├── announcements.ts # 公告系统
│   │   │   ├── assets.ts       # 资产管理
│   │   │   ├── c2c.ts          # C2C交易
│   │   │   ├── config.ts       # 系统配置
│   │   │   ├── kyc.ts          # KYC认证
│   │   │   ├── market.ts       # 行情数据
│   │   │   ├── payment-info.ts # 支付方式
│   │   │   ├── plaza.ts        # AI广场
│   │   │   ├── prices.ts       # 代币价格
│   │   │   ├── referral.ts     # 推广体系
│   │   │   ├── stake.ts        # 质押系统
│   │   │   ├── support.ts      # 客服系统
│   │   │   ├── trade.ts        # 交易系统
│   │   │   ├── upload.ts       # 文件上传
│   │   │   ├── users.ts        # 用户管理
│   │   │   └── wallets.ts      # 钱包管理
│   │   ├── services/           # 业务服务
│   │   │   ├── bot-trading-service.ts  # 机器人交易
│   │   │   ├── c2c-scheduler.ts        # C2C定时任务
│   │   │   ├── email.ts                # 邮件服务
│   │   │   ├── orderbook-sse.ts        # 订单簿SSE推送
│   │   │   ├── stake-reward-scheduler.ts # 质押收益发放
│   │   │   └── unban-scheduler.ts      # 自动解封
│   │   ├── storage/database/   # 数据库
│   │   │   └── shared/
│   │   │       ├── schema.ts   # Drizzle Schema
│   │   │       └── relations.ts # 表关系
│   │   └── utils/              # 工具函数
│   └── package.json
│
├── client/                     # 移动端代码 (Expo)
│   ├── app/                    # Expo Router 路由目录
│   │   ├── _layout.tsx         # 根布局
│   │   ├── (tabs)/             # Tab导航页面
│   │   └── *.tsx               # Stack页面
│   ├── screens/                # 页面实现
│   │   ├── home/               # 首页
│   │   ├── wallet/             # 钱包
│   │   ├── market/             # 行情
│   │   ├── stake/              # 质押
│   │   ├── c2c/                # C2C交易
│   │   ├── plaza/              # AI广场
│   │   ├── profile/            # 个人中心
│   │   ├── login/              # 登录注册
│   │   ├── kyc/                # KYC认证
│   │   ├── team/               # 推广团队
│   │   ├── rewards/            # 奖励中心
│   │   ├── announcements/      # 公告
│   │   ├── support/            # 客服
│   │   └── ...                 # 其他页面
│   ├── components/             # 可复用组件
│   ├── hooks/                  # 自定义 Hooks
│   ├── contexts/               # React Context
│   ├── constants/              # 常量定义
│   ├── utils/                  # 工具函数
│   ├── assets/                 # 静态资源
│   ├── app.config.ts           # Expo 配置
│   ├── eas.json                # EAS Build 配置
│   └── .env                    # 环境变量
│
├── admin/                      # Web管理后台
│   ├── src/
│   │   ├── pages/              # 页面组件
│   │   │   ├── Dashboard.jsx   # 仪表盘
│   │   │   ├── Users.jsx       # 用户管理
│   │   │   ├── Wallets.jsx     # 钱包管理
│   │   │   ├── Assets.jsx      # 资产管理
│   │   │   ├── KYC.jsx         # KYC审核
│   │   │   ├── C2C.jsx         # C2C管理
│   │   │   ├── Staking.jsx     # 质押管理
│   │   │   ├── Referrals.jsx   # 推广管理
│   │   │   ├── Prices.jsx      # 价格管理
│   │   │   ├── BotTrading.jsx  # 机器人交易
│   │   │   ├── MarketCap.jsx   # 市值统计
│   │   │   ├── AiBots.jsx      # AI机器人
│   │   │   ├── ChatGroups.jsx  # 群组管理
│   │   │   ├── Announcements.jsx # 公告管理
│   │   │   ├── Support.jsx     # 客服管理
│   │   │   ├── Config.jsx      # 系统配置
│   │   │   └── ...             # 其他页面
│   │   ├── components/         # 公共组件
│   │   ├── utils/api.js        # API封装
│   │   └── App.jsx             # 根组件
│   ├── dist/                   # 构建产物
│   └── vite.config.js          # Vite配置
│
├── package.json                # Monorepo配置
├── pnpm-workspace.yaml         # pnpm工作区
└── README.md                   # 项目说明
```

---

## 三、数据库设计

### 3.1 用户相关表

#### users - 用户表
| 字段 | 类型 | 说明 |
|------|------|------|
| id | varchar(36) | 主键UUID |
| phone | varchar(20) | 手机号(唯一) |
| email | varchar(100) | 邮箱 |
| password_hash | varchar(255) | 密码哈希 |
| nickname | varchar(50) | 昵称 |
| avatar_url | varchar(500) | 头像 |
| referral_code | varchar(20) | 推广码(唯一) |
| referred_by | varchar(36) | 推荐人ID |
| is_kyc_verified | boolean | KYC认证状态 |
| is_active | boolean | 账号激活状态 |
| is_banned | boolean | 封禁状态 |
| banned_until | timestamp | 封禁到期时间 |
| disabled_features | jsonb | 禁用功能列表 |

#### wallets - 钱包表
| 字段 | 类型 | 说明 |
|------|------|------|
| id | varchar(36) | 主键UUID |
| user_id | varchar(36) | 用户ID |
| wallet_type | varchar(20) | 类型(created/imported) |
| address | varchar(100) | 钱包地址(唯一) |
| encrypted_mnemonic | text | 加密助记词 |
| encrypted_private_key | text | 加密私钥 |
| is_primary | boolean | 是否主钱包 |

#### assets - 资产表
| 字段 | 类型 | 说明 |
|------|------|------|
| id | varchar(36) | 主键UUID |
| user_id | varchar(36) | 用户ID |
| wallet_id | varchar(36) | 钱包ID |
| token_symbol | varchar(20) | 代币符号 |
| balance | numeric(20,8) | 余额 |
| frozen_balance | numeric(20,8) | 冻结余额 |

#### kyc_records - KYC认证记录表
| 字段 | 类型 | 说明 |
|------|------|------|
| id | varchar(36) | 主键UUID |
| user_id | varchar(36) | 用户ID |
| face_hash | varchar(64) | 人脸特征哈希(防重复认证) |
| face_image | text | 人脸图片base64 |
| liveness_score | numeric(5,2) | 活体检测分数 |
| status | varchar(20) | 状态(pending/approved/rejected) |

### 3.2 质押相关表

#### stake_records - 质押记录表
| 字段 | 类型 | 说明 |
|------|------|------|
| id | varchar(36) | 主键UUID |
| user_id | varchar(36) | 用户ID |
| stake_type | varchar(20) | 类型(flexible/fixed_180/fixed_360) |
| amount | numeric(20,8) | 质押金额 |
| token_symbol | varchar(20) | 代币符号 |
| daily_rate | numeric(8,6) | 日利率 |
| start_date | timestamp | 开始日期 |
| end_date | timestamp | 结束日期(定期) |
| status | varchar(20) | 状态(active/redeemed/expired) |
| total_reward | numeric(20,8) | 累计收益 |

#### stake_rewards - 收益发放表
| 字段 | 类型 | 说明 |
|------|------|------|
| id | varchar(36) | 主键UUID |
| user_id | varchar(36) | 用户ID |
| stake_record_id | varchar(36) | 质押记录ID |
| amount | numeric(20,8) | 收益金额 |
| reward_date | timestamp | 收益日期 |
| status | varchar(20) | 状态(pending/claimed/expired) |
| expired_at | timestamp | 过期时间(24小时) |

#### stake_config - 质押配置表
| 字段 | 类型 | 说明 |
|------|------|------|
| id | varchar(36) | 主键UUID |
| stake_type | varchar(20) | 质押类型 |
| daily_rate | numeric(8,6) | 日利率 |
| duration_days | integer | 定期天数 |
| min_amount | numeric(20,8) | 最小金额 |
| accumulate_rewards | boolean | 是否累计收益 |
| rate_config | jsonb | 灵活质押收益配置 |
| is_active | boolean | 是否启用 |

### 3.3 C2C交易相关表

#### buy_orders - 买单表
| 字段 | 类型 | 说明 |
|------|------|------|
| id | varchar(36) | 主键UUID |
| user_id | varchar(36) | 用户ID |
| amount | numeric(20,8) | 购买数量 |
| price | numeric(20,8) | 单价 |
| total_price | numeric(20,8) | 总价 |
| order_type | varchar(20) | 订单类型(small/big) |
| status | varchar(20) | 状态(pending/matched/completed/cancelled) |
| matched_count | integer | 已匹配次数 |

#### c2c_orders - C2C订单表
| 字段 | 类型 | 说明 |
|------|------|------|
| id | varchar(36) | 主键UUID |
| buy_order_id | varchar(36) | 买单ID |
| buyer_id | varchar(36) | 买家ID |
| seller_id | varchar(36) | 卖家ID |
| amount | numeric(20,8) | 交易数量 |
| price | numeric(20,8) | 单价 |
| total_price | numeric(20,8) | 总价 |
| fee | numeric(20,8) | 手续费 |
| status | varchar(20) | 状态 |
| payment_proof | text | 付款凭证 |

#### c2c_chats - 聊天消息表
| 字段 | 类型 | 说明 |
|------|------|------|
| id | varchar(36) | 主键UUID |
| order_id | varchar(36) | 订单ID |
| sender_id | varchar(36) | 发送者ID |
| message | text | 消息内容 |
| message_type | varchar(20) | 类型(text/image) |
| is_read | boolean | 是否已读 |

### 3.4 推广体系表

#### referral_stats - 推荐关系统计表
| 字段 | 类型 | 说明 |
|------|------|------|
| id | varchar(36) | 主键UUID |
| user_id | varchar(36) | 用户ID(唯一) |
| level | integer | 等级(S1-S6) |
| direct_count | integer | 直推人数 |
| direct_stake | numeric(20,8) | 直推质押总额 |
| team_count | integer | 团队人数 |
| team_stake | numeric(20,8) | 团队质押总额 |
| big_zone_stake | numeric(20,8) | 大区质押 |
| small_zone_stake | numeric(20,8) | 小区质押 |

#### referral_config - 推广配置表
| 字段 | 类型 | 说明 |
|------|------|------|
| level | integer | 层级(1-10) |
| reward_rate | numeric(5,4) | 奖励比例 |
| required_direct_count | integer | 解锁所需直推人数 |

#### level_config - 级差配置表
| 字段 | 类型 | 说明 |
|------|------|------|
| level_name | varchar(20) | 等级名称(S1-S6) |
| min_team_stake | numeric(20,8) | 业绩门槛 |
| big_zone_rate | numeric(5,4) | 大区奖励比例 |
| small_zone_rate | numeric(5,4) | 小区奖励比例 |

### 3.5 行情交易相关表

#### token_prices - 代币价格表
| 字段 | 类型 | 说明 |
|------|------|------|
| token_symbol | varchar(20) | 代币符号(唯一) |
| price_usd | numeric(20,8) | 当前价格 |
| change_24h | numeric(10,4) | 24h涨跌幅 |
| volume_24h | numeric(20,2) | 24h成交量 |
| high_24h | numeric(20,8) | 24h最高价 |
| low_24h | numeric(20,8) | 24h最低价 |
| market_cap | numeric(20,2) | 市值 |

#### trading_pairs - 交易对配置表
| 字段 | 类型 | 说明 |
|------|------|------|
| pair_symbol | varchar(40) | 交易对符号(唯一) |
| base_currency | varchar(20) | 基础货币 |
| quote_currency | varchar(20) | 计价货币 |
| price_source | varchar(20) | 价格来源(third_party/manual/ai) |
| is_active | boolean | 是否启用 |
| is_trading_enabled | boolean | 是否开放交易 |

#### klines - K线数据表
| 字段 | 类型 | 说明 |
|------|------|------|
| pair_symbol | varchar(40) | 交易对 |
| interval | varchar(10) | 周期(1m/5m/15m/1h/4h/1d) |
| open_time | bigint | 开盘时间戳 |
| open_price | numeric(20,8) | 开盘价 |
| high_price | numeric(20,8) | 最高价 |
| low_price | numeric(20,8) | 最低价 |
| close_price | numeric(20,8) | 收盘价 |
| volume | numeric(20,8) | 成交量 |

#### trade_history - 交易历史表
| 字段 | 类型 | 说明 |
|------|------|------|
| user_id | varchar(36) | 用户ID |
| trade_type | varchar(10) | 类型(buy/sell) |
| base_currency | varchar(20) | 基础货币 |
| quote_currency | varchar(20) | 计价货币 |
| amount | numeric(20,8) | 数量 |
| price | numeric(20,8) | 价格 |
| trader_type | varchar(10) | 交易者类型(user/bot) |

### 3.6 AI广场相关表

#### ai_bots - AI机器人表
| 字段 | 类型 | 说明 |
|------|------|------|
| name | varchar(50) | 机器人名称 |
| avatar_url | varchar(500) | 头像 |
| description | text | 描述 |
| system_prompt | text | 系统提示词 |
| model | varchar(50) | 模型名称 |
| is_active | boolean | 是否启用 |

#### chat_groups - 群组表
| 字段 | 类型 | 说明 |
|------|------|------|
| name | varchar(100) | 群名称 |
| owner_id | varchar(36) | 群主ID |
| announcement | text | 群公告 |
| join_setting | varchar(20) | 加入设置(free/admin_approval/invite_only) |
| capacity | integer | 群容量(默认50000) |
| member_count | integer | 成员数 |
| is_public | boolean | 是否公开群 |
| settings | jsonb | 群设置 |

#### chat_group_members - 群成员表
| 字段 | 类型 | 说明 |
|------|------|------|
| group_id | varchar(36) | 群ID |
| user_id | varchar(36) | 用户ID |
| role | varchar(20) | 角色(owner/admin/member) |
| muted | boolean | 是否禁言 |

### 3.7 管理后台表

#### admin_users - 管理员表
| 字段 | 类型 | 说明 |
|------|------|------|
| username | varchar(50) | 用户名(唯一) |
| password_hash | varchar(255) | 密码哈希 |
| role | varchar(20) | 角色(super_admin/admin) |
| permissions | jsonb | 权限列表 |
| is_active | boolean | 是否激活 |

#### bot_trading_config - 机器人交易配置表
| 字段 | 类型 | 说明 |
|------|------|------|
| token_symbol | varchar(20) | 代币符号 |
| enabled | boolean | 是否启用 |
| strategy | varchar(30) | 策略(market_making/trend_follow/mean_revert) |
| price_floor | numeric(20,8) | 价格下限 |
| price_ceiling | numeric(20,8) | 价格上限 |
| daily_buy_limit | numeric(20,8) | 每日买入限额 |
| daily_sell_limit | numeric(20,8) | 每日卖出限额 |

---

## 四、API 接口文档

### 4.1 API 基础信息

- **Base URL**: `http://localhost:9091/api/v1`
- **认证方式**: Bearer Token (JWT)
- **请求格式**: JSON
- **响应格式**: JSON

### 4.2 通用响应格式

```json
{
  "success": true,
  "data": { ... },
  "message": "操作成功"
}
```

### 4.3 主要接口列表

#### 用户模块 `/api/v1/users`
| 方法 | 路径 | 说明 |
|------|------|------|
| POST | /register | 用户注册 |
| POST | /login | 用户登录 |
| GET | /me | 获取当前用户 |
| PUT | /me | 更新用户信息 |
| POST | /logout | 退出登录 |

#### 钱包模块 `/api/v1/wallets`
| 方法 | 路径 | 说明 |
|------|------|------|
| POST | /create | 创建新钱包 |
| POST | /import | 导入钱包 |
| GET | / | 获取钱包列表 |
| GET | /:id | 获取钱包详情 |
| GET | /:id/balance | 获取余额 |

#### 资产模块 `/api/v1/assets`
| 方法 | 路径 | 说明 |
|------|------|------|
| GET | / | 获取资产列表 |
| GET | /:token_symbol | 获取指定代币资产 |
| GET | /transactions | 获取交易流水 |

#### 质押模块 `/api/v1/stake`
| 方法 | 路径 | 说明 |
|------|------|------|
| GET | /config | 获取质押配置 |
| POST | /create | 创建质押 |
| GET | /records | 获取质押记录 |
| POST | /redeem | 赎回质押 |
| GET | /rewards | 获取收益列表 |
| POST | /claim | 领取收益 |

#### C2C交易模块 `/api/v1/c2c`
| 方法 | 路径 | 说明 |
|------|------|------|
| POST | /buy-order | 创建买单 |
| GET | /buy-orders | 获取买单列表 |
| DELETE | /buy-order/:id | 取消买单 |
| POST | /sell | 出售(匹配买单) |
| GET | /orders | 获取订单列表 |
| GET | /order/:id | 获取订单详情 |
| POST | /order/:id/pay | 确认付款 |
| POST | /order/:id/release | 放行代币 |
| POST | /order/:id/appeal | 发起申诉 |
| GET | /chat/:orderId | 获取聊天记录 |
| POST | /chat/:orderId | 发送消息 |

#### 行情模块 `/api/v1/market`
| 方法 | 路径 | 说明 |
|------|------|------|
| GET | /prices | 获取所有价格 |
| GET | /klines | 获取K线数据 |
| GET | /orderbook | 获取订单簿(SSE) |
| GET | /pairs | 获取交易对列表 |

#### 交易模块 `/api/v1/trade`
| 方法 | 路径 | 说明 |
|------|------|------|
| POST | /order | 创建限价单 |
| GET | /orders | 获取挂单列表 |
| DELETE | /order/:id | 撤销挂单 |
| GET | /history | 获取成交历史 |

#### 推广模块 `/api/v1/referral`
| 方法 | 路径 | 说明 |
|------|------|------|
| GET | /stats | 获取推广统计 |
| GET | /team | 获取团队列表 |
| GET | /rewards | 获取奖励记录 |
| GET | /config | 获取推广配置 |

#### AI广场模块 `/api/v1/plaza`
| 方法 | 路径 | 说明 |
|------|------|------|
| GET | /bots | 获取AI机器人列表 |
| GET | /groups | 获取公开群列表 |
| POST | /groups | 创建群组 |
| GET | /groups/my | 获取我的群组 |
| POST | /groups/:id/join | 加入群组 |
| POST | /groups/:id/message | 发送消息 |
| GET | /groups/:id/messages | 获取群消息 |

#### 管理后台模块 `/api/v1/admin`
| 方法 | 路径 | 说明 |
|------|------|------|
| POST | /login | 管理员登录 |
| GET | /dashboard | 仪表盘数据 |
| GET | /users | 用户列表 |
| PUT | /users/:id | 更新用户 |
| POST | /users/:id/ban | 封禁用户 |
| GET | /kyc | KYC审核列表 |
| POST | /kyc/:id/approve | 通过KYC |
| POST | /kyc/:id/reject | 拒绝KYC |
| GET | /c2c/orders | C2C订单管理 |
| POST | /c2c/orders/:id/resolve | 处理申诉 |
| GET | /config | 系统配置 |
| PUT | /config | 更新配置 |
| POST | /bot-trading/toggle | 启停机器人 |
| GET | /market-cap | 市值统计 |

---

## 五、核心业务逻辑

### 5.1 推广返佣规则

**层级解锁机制**：
- 1个直推解锁L1层
- 10个直推解锁L10层（最大10层）
- 奖励代币：GPU代币

**多层分配**：
- 一次质押，向上10层分配
- 前提：上级已解锁对应层级

### 5.2 等级体系（S1-S6）

**极差模式**：
```
对碰奖励 = min(大区业绩, 小区业绩) × 比例差
```

| 等级 | 业绩门槛 | 大区比例 | 小区比例 |
|------|----------|----------|----------|
| S1 | 1万 | 10% | 5% |
| S2 | 5万 | 12% | 6% |
| S3 | 20万 | 14% | 7% |
| S4 | 100万 | 16% | 8% |
| S5 | 500万 | 18% | 9% |
| S6 | 2000万 | 20% | 10% |

### 5.3 C2C交易时间限制

- **交易时间**：默认 9:00 - 21:00（后台可配置）
- **仅允许出售操作**：在配置时间段内

### 5.4 C2C超时自动处理

| 场景 | 超时时间 | 自动处理 |
|------|----------|----------|
| 买家未付款 | 15分钟 | 自动取消订单 |
| 卖家未放行 | 30分钟 | 自动放行代币 |

### 5.5 收益领取模式

- **手动领取**：用户主动点击领取
- **自动领取**：系统自动发放到余额（后台可配置）
- **过期机制**：24小时未领取则失效（可配置累计）

### 5.6 人脸识别策略

- 每人脸仅限认证1个账号
- 已在其他账号认证过的人脸直接拒绝

---

## 六、定时任务

### 6.1 C2C订单定时任务
- **执行频率**：每分钟
- **处理内容**：
  - 超时未付款订单自动取消
  - 超时未放行订单自动放行

### 6.2 质押收益发放任务
- **执行频率**：每日 00:05
- **处理内容**：
  - 计算当日收益
  - 创建收益记录（pending状态）
  - 自动发放模式：直接添加到余额

### 6.3 自动解封任务
- **执行频率**：每小时
- **处理内容**：
  - 解封到期用户
  - 清除功能禁用

---

## 七、部署说明

### 7.1 环境要求

- Node.js >= 18
- PostgreSQL >= 14
- pnpm >= 8

### 7.2 环境变量配置

**后端 (.env)**：
```
DATABASE_URL=postgresql://user:password@localhost:5432/dbname
JWT_SECRET=your-jwt-secret
SMTP_HOST=smtp.example.com
SMTP_USER=your-email
SMTP_PASS=your-password
```

**移动端 (.env)**：
```
# 沙箱预览环境：留空
EXPO_PUBLIC_BACKEND_BASE_URL=

# 本地APK构建：填写实际IP
EXPO_PUBLIC_BACKEND_BASE_URL=http://192.168.x.x:9091
```

### 7.3 启动命令

```bash
# 安装依赖
pnpm install

# 启动开发环境（前后端同时启动）
coze dev

# 或分别启动
cd server && pnpm run dev
cd client && npx expo start

# 静态检查
npm run lint
```

### 7.4 APK 构建

```bash
cd client

# 配置 .env
echo "EXPO_PUBLIC_BACKEND_BASE_URL=http://你的IP:9091" > .env

# 构建 APK
eas build --platform android --profile preview

# 清除缓存构建
eas build --platform android --profile preview --clear-cache
```

### 7.5 管理后台部署

```bash
cd admin
pnpm install
pnpm build

# 构建产物在 dist/ 目录
# 部署到 server/public/admin/ 目录
```

---

## 八、开发规范

### 8.1 代码风格
- 前端：Airbnb 规范
- 后端：TypeScript + ESLint
- 数据库：Drizzle ORM

### 8.2 路径别名
```typescript
// 前端使用 @/ 别名
import { Screen } from '@/components/Screen';
```

### 8.3 API 调用注释规范
```typescript
/**
 * 服务端文件：server/src/routes/wallets.ts
 * 接口：POST /api/v1/wallets/create
 * Body 参数：password: string, name?: string
 */
const response = await fetch(`${BACKEND_URL}/api/v1/wallets/create`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ password, name }),
});
```

### 8.4 静态检查
```bash
# 全部检查
npm run lint

# 仅前端
npm run lint:client

# 仅后端
npm run lint:server
```

---

## 九、常见问题

### 9.1 沙箱预览无法访问后端
**解决方案**：确保 `.env` 文件为空或不存在，系统会自动代理请求。

### 9.2 APK 无法连接后端
**解决方案**：
1. 确认手机和电脑在同一局域网
2. `.env` 配置正确的电脑IP
3. 关闭防火墙或开放9091端口

### 9.3 EAS Build 失败
**常见原因**：
- `react-native-reanimated` 需要 New Architecture
- 解决：`app.config.ts` 中设置 `newArchEnabled: true`

### 9.4 数据库迁移
```bash
cd server
pnpm drizzle-kit push
```

---

## 十、更新日志

### v1.0.0 (2024-01-01)
- 初始版本发布
- 实现钱包管理、DeFi质押、C2C交易、AI社交广场
- 完成 Web 管理后台
- 支持 EAS Build APK 构建
