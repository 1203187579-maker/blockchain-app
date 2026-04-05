/**
 * API 服务层 - 封装所有后端 API 调用
 */

import { Platform } from 'react-native';

// 动态获取后端 URL
// Web 端：优先使用环境变量 EXPO_PUBLIC_BACKEND_BASE_URL
// 移动端：使用环境变量 EXPO_PUBLIC_BACKEND_BASE_URL
// 开发环境本地调试：使用 localhost:9091
export const getBaseUrl = () => {
  // 优先使用环境变量（生产环境和外部访问）
  if (process.env.EXPO_PUBLIC_BACKEND_BASE_URL) {
    return process.env.EXPO_PUBLIC_BACKEND_BASE_URL;
  }
  // Web 端本地开发：使用当前域名通过代理访问
  if (Platform.OS === 'web' && typeof window !== 'undefined') {
    return window.location.origin;
  }
  // 默认值
  return 'http://localhost:9091';
};

const BASE_URL = getBaseUrl();

// ==================== 类型定义 ====================

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

export interface User {
  id: string;
  phone?: string;
  wallet_address?: string;
  nickname?: string;
  avatar_url?: string;
  referral_code: string;
  is_kyc_verified: boolean;
  disabled_features?: string[]; // 禁用的功能列表
  created_at: string;
}

export interface ReferralStats {
  id: string;
  user_id: string;
  level: number;
  direct_count: number;
  direct_stake: string;
  team_count: number;
  team_stake: string;
  big_zone_stake: string;
  small_zone_stake: string;
  total_reward: string;
}

export interface Wallet {
  id: string;
  user_id: string;
  wallet_type: 'created' | 'imported' | 'imported_mnemonic' | 'imported_private_key';
  address: string;
  is_primary: boolean;
  has_mnemonic?: boolean;
  created_at: string;
}

export interface Asset {
  id: string;
  user_id: string;
  wallet_id: string;
  token_symbol: string;
  balance: string;
  frozen_balance: string;
  price_usd?: string;
  value_usd?: string;
  change_24h?: string;
}

export interface Transaction {
  id: string;
  user_id: string;
  type: string;
  amount: string;
  token_symbol: string;
  balance_before: string;
  balance_after: string;
  from_address?: string;
  to_address?: string;
  related_id?: string;
  status: 'pending' | 'completed' | 'failed';
  note?: string;
  created_at: string;
}

export interface StakeRecord {
  id: string;
  user_id: string;
  stake_type: 'flexible' | 'fixed_180' | 'fixed_360';
  amount: string;
  token_symbol: string;
  daily_rate: string;
  start_date: string;
  end_date?: string;
  status: 'active' | 'redeemed' | 'expired';
  total_reward: string;
}

export interface RewardRecord {
  id: string;
  amount: string;
  rewardDate: string;
  claimedAt: string;
}

export interface C2COrder {
  id: string;
  buyer_id: string;
  seller_id: string;
  amount: string;
  token_symbol: string;
  price: string;
  total_price: string;
  status: 'pending_payment' | 'paid' | 'completed' | 'cancelled' | 'appealing';
  payment_proof?: string;
  created_at: string;
}

export interface BuyOrder {
  id: string;
  user_id: string;
  amount: string;
  token_symbol: string;
  price: string;
  total_price: string;
  order_type: 'small' | 'big';
  status: 'pending' | 'matched' | 'completed' | 'cancelled';
  created_at: string;
}

export interface ChatMessage {
  id: string;
  order_id: string;
  sender_id: string;
  message: string;
  message_type: 'text' | 'image' | 'system';
  created_at: string;
}

export interface TokenPrice {
  token_symbol: string;
  price_usd: string;
  change_24h: string;
  isViewable?: boolean;
  isTradingEnabled?: boolean;
}

// ==================== 工具函数 ====================

let authToken: string | null = null;

export const setAuthToken = (token: string | null) => {
  authToken = token;
};

export const getAuthToken = () => authToken;

const request = async <T = any>(
  endpoint: string,
  options: {
    method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
    body?: any;
    headers?: Record<string, string>;
  } = {}
): Promise<ApiResponse<T>> => {
  const { method = 'GET', body, headers = {} } = options;

  const url = `${BASE_URL}/api/v1${endpoint}`;
  
  const requestHeaders: Record<string, string> = {
    'Content-Type': 'application/json',
    ...headers,
  };

  if (authToken) {
    requestHeaders['Authorization'] = `Bearer ${authToken}`;
  }

  try {
    const response = await fetch(url, {
      method,
      headers: requestHeaders,
      body: body ? JSON.stringify(body) : undefined,
    });

    const data = await response.json();
    
    if (!response.ok) {
      return {
        success: false,
        error: data.error || data.message || '请求失败',
      };
    }

    return {
      success: true,
      data: data.data || data,
      message: data.message,
    };
  } catch (error: any) {
    console.error(`API Error [${method} ${endpoint}]:`, error);
    return {
      success: false,
      error: error.message || '网络错误，请检查网络连接',
    };
  }
};

// ==================== 用户相关 API ====================

export const userApi = {
  /**
   * 创建钱包并注册
   * POST /api/v1/users/wallet-create
   * Body: password, referral_code?
   */
  walletCreate: (password: string, referralCode?: string) =>
    request<{ user: User; wallet: Wallet & { mnemonic?: string }; token: string; expires_at: string }>('/users/wallet-create', {
      method: 'POST',
      body: { password, referral_code: referralCode },
    }),

  /**
   * 导入钱包并登录/注册
   * POST /api/v1/users/wallet-import
   * Body: mnemonic?, private_key?, password
   */
  walletImport: (data: { mnemonic?: string; private_key?: string; password: string }) =>
    request<{ user: User; wallet: Wallet; token: string; expires_at: string; is_new_user: boolean }>('/users/wallet-import', {
      method: 'POST',
      body: data,
    }),

  /**
   * 用户注册
   * POST /api/v1/users/register
   * Body: phone, password, referral_code?
   */
  register: (phone: string, password: string, referralCode?: string) =>
    request<{ user: User; token: string; expires_at: string }>('/users/register', {
      method: 'POST',
      body: { phone, password, referral_code: referralCode },
    }),

  /**
   * 用户登录
   * POST /api/v1/users/login
   * Body: phone, password
   */
  login: (phone: string, password: string) =>
    request<{ user: User; token: string; expires_at: string }>('/users/login', {
      method: 'POST',
      body: { phone, password },
    }),

  /**
   * 获取当前用户信息
   * GET /api/v1/users/me
   */
  getMe: () =>
    request<{ user: User; referral_stats?: ReferralStats }>('/users/me'),

  /**
   * 更新用户信息
   * PUT /api/v1/users/me
   * Body: nickname?, avatar_url?
   */
  updateMe: (data: { nickname?: string; avatar_url?: string }) =>
    request('/users/me', {
      method: 'PUT',
      body: data,
    }),

  /**
   * 退出登录
   * POST /api/v1/users/logout
   */
  logout: () =>
    request('/users/logout', {
      method: 'POST',
    }),
};

// ==================== 钱包相关 API ====================

export const walletApi = {
  /**
   * 创建钱包
   * POST /api/v1/wallets/create
   * Body: password
   */
  create: (password: string) =>
    request<{ wallet: Wallet & { mnemonic?: string } }>('/wallets/create', {
      method: 'POST',
      body: { password },
    }),

  /**
   * 导入钱包（支持助记词或私钥）
   * POST /api/v1/wallets/import
   * Body: mnemonic?, private_key?, password
   */
  import: (data: { mnemonic?: string; private_key?: string; password: string }) =>
    request<{ wallet: Wallet }>('/wallets/import', {
      method: 'POST',
      body: data,
    }),

  /**
   * 导出助记词
   * POST /api/v1/wallets/export-mnemonic
   * Body: password
   */
  exportMnemonic: (password: string) =>
    request<{ mnemonic: string; address: string }>('/wallets/export-mnemonic', {
      method: 'POST',
      body: { password },
    }),

  /**
   * 导出私钥
   * POST /api/v1/wallets/export-private-key
   * Body: password
   */
  exportPrivateKey: (password: string) =>
    request<{ private_key: string; address: string }>('/wallets/export-private-key', {
      method: 'POST',
      body: { password },
    }),

  /**
   * 获取钱包列表
   * GET /api/v1/wallets
   */
  getList: () =>
    request<{ wallets: Wallet[] }>('/wallets'),

  /**
   * 获取钱包详情
   * GET /api/v1/wallets/:id
   */
  getById: (id: string) =>
    request<{ wallet: Wallet }>(`/wallets/${id}`),
};

// ==================== 资产相关 API ====================

export const assetApi = {
  /**
   * 获取用户资产列表
   * GET /api/v1/assets
   */
  getList: () =>
    request<{ assets: Asset[]; total_value_usd: string }>('/assets'),

  /**
   * 获取指定代币资产
   * GET /api/v1/assets/:symbol
   */
  getBySymbol: (symbol: string) =>
    request<{ asset: Asset }>(`/assets/${symbol}`),

  /**
   * 转账
   * POST /api/v1/assets/transfer
   * Body: to_address, amount, token_symbol, password
   */
  transfer: (data: { to_address: string; amount: string; token_symbol: string; password: string }) =>
    request<{ tx_hash: string }>('/assets/transfer', {
      method: 'POST',
      body: data,
    }),

  /**
   * 获取交易记录
   * GET /api/v1/assets/transactions
   * Query: type?, page?, limit?
   */
  getTransactions: (params?: { type?: string; page?: number; limit?: number }) => {
    const query = new URLSearchParams();
    if (params?.type) query.append('type', params.type);
    if (params?.page) query.append('page', params.page.toString());
    if (params?.limit) query.append('limit', params.limit.toString());
    const queryString = query.toString();
    return request<{ transactions: Transaction[]; total: number; page: number; limit: number }>(
      `/assets/transactions${queryString ? `?${queryString}` : ''}`
    );
  },
};

// ==================== 质押相关 API ====================

export const stakeApi = {
  /**
   * 获取质押配置
   * GET /api/v1/stake/config
   */
  getConfig: () =>
    request<{ configs: any[] }>('/stake/config'),

  /**
   * 获取用户质押记录
   * GET /api/v1/stake/my-stakes
   */
  getRecords: () =>
    request<{ stakes: StakeRecord[]; total_pending_reward: string }>('/stake/my-stakes'),

  /**
   * 质押
   * POST /api/v1/stake/create
   * Body: amount, stake_type, password
   */
  stake: (data: { amount: string; stake_type: 'flexible' | 'fixed_180' | 'fixed_360'; password: string }) =>
    request<{ stake: StakeRecord }>('/stake/create', {
      method: 'POST',
      body: { stake_type: data.stake_type, amount: data.amount, password: data.password },
    }),

  /**
   * 赎回
   * POST /api/v1/stake/redeem
   * Body: stake_id, password
   */
  redeem: (stakeId: string, password: string) =>
    request<{ redeemed_amount: string }>('/stake/redeem', {
      method: 'POST',
      body: { stake_id: stakeId, password },
    }),

  /**
   * 领取收益
   * POST /api/v1/stake/claim-rewards
   */
  claim: () =>
    request<{ claimed_amount: string }>('/stake/claim-rewards', {
      method: 'POST',
    }),

  /**
   * 获取待领取收益（已合并到getRecords）
   * GET /api/v1/stake/my-stakes
   */
  getPendingRewards: () =>
    request<{ total: string }>('/stake/my-stakes'),

  /**
   * 获取收益领取记录
   * GET /api/v1/stake/reward-records
   * Query: page, pageSize
   */
  getRewardRecords: (page: number = 1, pageSize: number = 20) =>
    request<{ records: RewardRecord[]; total: number; totalClaimed: string; page: number; pageSize: number }>(
      `/stake/reward-records?page=${page}&pageSize=${pageSize}`
    ),
};

// ==================== C2C交易相关 API ====================

export const c2cApi = {
  /**
   * 获取买单列表
   * GET /api/v1/c2c/buy-orders
   * Query: order_type (small/big)
   */
  getBuyOrders: (orderType: 'small' | 'big') =>
    request<{ orders: BuyOrder[] }>(`/c2c/buy-orders?order_type=${orderType}`),

  /**
   * 发布买单
   * POST /api/v1/c2c/buy-orders
   * Body: amount, price, order_type
   */
  createBuyOrder: (data: { amount: string; price: string; order_type: 'small' | 'big' }) =>
    request<{ order: BuyOrder }>('/c2c/buy-orders', {
      method: 'POST',
      body: data,
    }),

  /**
   * 获取我的订单
   * GET /api/v1/c2c/my-orders
   */
  getMyOrders: () =>
    request<{ orders: C2COrder[] }>('/c2c/my-orders'),

  /**
   * 获取下一个待分配的买单（自动分配模式）
   * GET /api/v1/c2c/next-buy-order
   */
  getNextBuyOrder: () =>
    request<{ autoMatchEnabled: boolean; nextOrder: BuyOrder | null }>('/c2c/next-buy-order'),

  /**
   * 出售（匹配买单）
   * POST /api/v1/c2c/sell
   * Body: buy_order_id?, amount?
   * - 自动分配模式：不传 buy_order_id
   * - 手动选择模式：传 buy_order_id
   */
  sell: (buyOrderId?: string, amount?: string) =>
    request<{ order: C2COrder }>('/c2c/sell', {
      method: 'POST',
      body: buyOrderId ? { buy_order_id: buyOrderId, amount } : { amount },
    }),

  /**
   * 确认付款
   * POST /api/v1/c2c/confirm-payment
   * Body: order_id, payment_proof?
   */
  confirmPayment: (orderId: string, paymentProof?: string) =>
    request('/c2c/confirm-payment', {
      method: 'POST',
      body: { order_id: orderId, payment_proof: paymentProof },
    }),

  /**
   * 放币
   * POST /api/v1/c2c/release
   * Body: order_id
   */
  release: (orderId: string) =>
    request('/c2c/release', {
      method: 'POST',
      body: { order_id: orderId },
    }),

  /**
   * 取消订单
   * POST /api/v1/c2c/cancel
   * Body: order_id, reason?
   */
  cancel: (orderId: string, reason?: string) =>
    request('/c2c/cancel', {
      method: 'POST',
      body: { order_id: orderId, reason },
    }),

  /**
   * 获取聊天消息
   * GET /api/v1/c2c/chat/:order_id
   */
  getChatMessages: (orderId: string) =>
    request<{ messages: ChatMessage[] }>(`/c2c/chat/${orderId}`),

  /**
   * 发送消息
   * POST /api/v1/c2c/chat
   * Body: order_id, message, message_type?
   */
  sendMessage: (orderId: string, message: string, messageType: string = 'text') =>
    request<{ message_id: string }>('/c2c/chat', {
      method: 'POST',
      body: { order_id: orderId, message, message_type: messageType },
    }),

  /**
   * 申诉
   * POST /api/v1/c2c/appeal
   * Body: order_id, reason
   */
  appeal: (orderId: string, reason: string) =>
    request('/c2c/appeal', {
      method: 'POST',
      body: { order_id: orderId, reason },
    }),

  /**
   * 取消申诉（只有卖家可以）
   * POST /api/v1/c2c/cancel-appeal
   * Body: order_id
   */
  cancelAppeal: (orderId: string) =>
    request('/c2c/cancel-appeal', {
      method: 'POST',
      body: { order_id: orderId },
    }),

  /**
   * 获取我的求购单
   * GET /api/v1/c2c/my-buy-orders
   */
  getMyBuyOrders: () =>
    request<{ orders: BuyOrder[]; total: number }>('/c2c/my-buy-orders'),

  /**
   * 取消求购单
   * POST /api/v1/c2c/cancel-buy-order
   * Body: order_id
   */
  cancelBuyOrder: (orderId: string) =>
    request('/c2c/cancel-buy-order', {
      method: 'POST',
      body: { order_id: orderId },
    }),
};

// ==================== KYC相关 API ====================

export const kycApi = {
  /**
   * 获取KYC状态
   * GET /api/v1/kyc/status
   */
  getStatus: () =>
    request<{ status: 'none' | 'pending' | 'approved' | 'rejected'; record?: any }>('/kyc/status'),

  /**
   * 提交KYC
   * POST /api/v1/kyc/submit
   * Body: face_image, id_front?, id_back?
   */
  submit: (data: { face_image: string; id_front?: string; id_back?: string }) =>
    request('/kyc/submit', {
      method: 'POST',
      body: data,
    }),
};

// ==================== 推广相关 API ====================

export const referralApi = {
  /**
   * 获取团队统计
   * GET /api/v1/referral/stats
   */
  getStats: () =>
    request<ReferralStats>('/referral/stats'),

  /**
   * 获取团队列表
   * GET /api/v1/referral/team
   * Query: level?
   */
  getTeam: (level?: number) =>
    request<{ members: any[] }>(`/referral/team${level ? `?level=${level}` : ''}`),

  /**
   * 获取奖励记录
   * GET /api/v1/referral/rewards
   */
  getRewards: () =>
    request<{ rewards: any[] }>('/referral/rewards'),
};

// ==================== 价格相关 API ====================

export const priceApi = {
  /**
   * 获取所有代币价格
   * GET /api/v1/prices
   */
  getAll: () =>
    request<{ prices: TokenPrice[] }>('/prices'),

  /**
   * 获取指定代币价格
   * GET /api/v1/prices/:symbol
   */
  getBySymbol: (symbol: string) =>
    request<{ price: TokenPrice }>(`/prices/${symbol}`),
};

// ==================== 交易相关 API ====================

export const tradeApi = {
  /**
   * 获取用户交易余额
   * GET /api/v1/trade/balance
   */
  getBalance: () =>
    request<{ usdtBalance: string; coinBalances: Record<string, string> }>('/trade/balance'),

  /**
   * 获取币种交易配置
   * GET /api/v1/trade/config/:symbol
   */
  getConfig: (symbol: string) =>
    request<{ base_currency: string; quote_currency: string; isTradingEnabled: boolean; min_trade_amount: number }>(`/trade/config/${symbol}`),

  /**
   * 执行交易（买入/卖出）- 即时成交
   * POST /api/v1/trade/execute
   * Body: tradeType, baseCurrency, amount, price
   */
  execute: (data: { tradeType: 'buy' | 'sell'; baseCurrency: string; amount: number; price: number }) =>
    request<{ type: string; symbol: string; amount: number; price: number; totalUsdt?: number; receivedUsdt?: number; message: string }>('/trade/execute', {
      method: 'POST',
      body: data,
    }),

  /**
   * 获取交易历史
   * GET /api/v1/trade/history
   */
  getHistory: (limit: number = 20, offset: number = 0) =>
    request<any[]>(`/trade/history?limit=${limit}&offset=${offset}`),

  /**
   * 创建限价挂单
   * POST /api/v1/trade/order
   * Body: orderType, baseCurrency, amount, price
   */
  createOrder: (data: { orderType: 'buy' | 'sell'; baseCurrency: string; amount: number; price: number }) =>
    request<{ orderId: string; orderType: string; amount: number; price: number; matchedAmount: number; status: string; message: string }>('/trade/order', {
      method: 'POST',
      body: data,
    }),

  /**
   * 取消挂单
   * DELETE /api/v1/trade/order/:orderId
   */
  cancelOrder: (orderId: string) =>
    request<{ refundAmount: number; refundCurrency: string }>(`/trade/order/${orderId}`, {
      method: 'DELETE',
    }),

  /**
   * 获取订单簿（买卖盘深度）
   * GET /api/v1/trade/orderbook/:symbol
   */
  getOrderbook: (symbol: string, limit: number = 20) =>
    request<{
      symbol: string;
      bids: { price: string; amount: number; count: number }[];
      asks: { price: string; amount: number; count: number }[];
    }>(`/trade/orderbook/${symbol}?limit=${limit}`),

  /**
   * 获取我的挂单
   * GET /api/v1/trade/my-orders
   */
  getMyOrders: (symbol?: string, status?: string) => {
    const params = new URLSearchParams();
    if (symbol) params.append('symbol', symbol);
    if (status) params.append('status', status);
    const query = params.toString() ? `?${params.toString()}` : '';
    return request<any[]>(`/trade/my-orders${query}`);
  },
};

// ==================== 配置相关 API ====================

export const configApi = {
  /**
   * 获取公开系统配置
   * GET /api/v1/config/public
   */
  getPublic: () =>
    request<{ config: Record<string, string> }>('/config/public'),
};
