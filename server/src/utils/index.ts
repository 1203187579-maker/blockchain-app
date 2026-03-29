import { randomBytes, createHash } from 'crypto';

// 生成唯一ID
export const generateId = (): string => {
  return randomBytes(16).toString('hex');
};

// 生成推荐码
export const generateReferralCode = (): string => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let code = '';
  for (let i = 0; i < 8; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
};

// 密码哈希
export const hashPassword = (password: string): string => {
  return createHash('sha256').update(password).digest('hex');
};

// 验证密码
export const verifyPassword = (password: string, hash: string): boolean => {
  return hashPassword(password) === hash;
};

// 生成 Token
export const generateToken = (): string => {
  return randomBytes(32).toString('hex');
};

// 人脸特征哈希（用于防重复认证）
export const generateFaceHash = (faceData: string): string => {
  return createHash('sha256').update(faceData).digest('hex');
};

// 金额格式化
export const formatAmount = (amount: string | number, decimals: number = 8): string => {
  const num = typeof amount === 'string' ? parseFloat(amount) : amount;
  return num.toFixed(decimals);
};

// 计算利息
export const calculateInterest = (
  principal: number,
  dailyRate: number,
  days: number
): number => {
  return principal * dailyRate * days;
};

// 生成钱包地址（模拟）
export const generateWalletAddress = (prefix: string = '0x'): string => {
  return prefix + randomBytes(20).toString('hex');
};

// 加密助记词（模拟，实际应使用专业加密库）
export const encryptMnemonic = (mnemonic: string, password: string): string => {
  // 简化实现，实际应使用 AES-256-GCM
  const key = createHash('sha256').update(password).digest();
  return Buffer.from(mnemonic).toString('base64');
};

// 解密助记词
export const decryptMnemonic = (encrypted: string, password: string): string => {
  // 简化实现
  return Buffer.from(encrypted, 'base64').toString('utf-8');
};

// 生成助记词（模拟，实际应使用 bip39）
export const generateMnemonic = (): string => {
  const words = [
    'abandon', 'ability', 'able', 'about', 'above', 'absent', 'absorb', 'abstract',
    'absurd', 'abuse', 'access', 'accident', 'account', 'accuse', 'achieve', 'acid',
    'acoustic', 'acquire', 'across', 'act', 'action', 'actor', 'actress', 'actual'
  ];
  const selected = [];
  for (let i = 0; i < 12; i++) {
    selected.push(words[Math.floor(Math.random() * words.length)]);
  }
  return selected.join(' ');
};

// 分页参数处理
export const getPaginationParams = (query: any) => {
  const page = parseInt(query.page) || 1;
  const limit = Math.min(parseInt(query.limit) || 20, 100);
  const offset = (page - 1) * limit;
  return { page, limit, offset };
};

// 响应格式化
export const successResponse = <T>(data: T, message: string = 'success') => ({
  success: true,
  message,
  data,
  timestamp: new Date().toISOString()
});

export const errorResponse = (message: string, code?: string) => ({
  success: false,
  message,
  code,
  timestamp: new Date().toISOString()
});
