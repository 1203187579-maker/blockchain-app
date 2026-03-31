import express from 'express';
import type { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import { getSupabaseClient } from '../storage/database/supabase-client';
import { successResponse, errorResponse, generateId, verifyPassword, auditLog } from '../utils';
import {
  derivePrivateKeyFromMnemonic,
  encryptData,
} from '../utils/wallet';
import { authLimiter, auditMiddleware } from '../middleware/security';

const router = express.Router();

// 管理员登录（添加速率限制和审计）
router.post('/login', authLimiter, auditMiddleware('ADMIN_LOGIN', 'admin_users'), async (req: Request, res: Response) => {
  try {
    const { username, password } = req.body;
    
    // 输入验证
    if (!username || !password) {
      return res.status(400).json({ success: false, message: '用户名和密码不能为空' });
    }
    
    const client = getSupabaseClient();
    
    // 查询管理员账号
    const { data: adminUser } = await client
      .from('admin_users')
      .select('*')
      .eq('username', username)
      .eq('is_active', true)
      .maybeSingle();

    if (!adminUser) {
      return res.status(401).json({ success: false, message: '用户名或密码错误' });
    }

    // 验证密码（支持 bcrypt 哈希和 SHA256 向后兼容）
    let passwordValid = false;
    
    if (adminUser.password_hash) {
      // 检查是否为 bcrypt 格式（以 $2a$ 或 $2b$ 开头）
      const isBcrypt = adminUser.password_hash.startsWith('$2a$') || 
                        adminUser.password_hash.startsWith('$2b$');
      
      if (isBcrypt) {
        // 使用 bcrypt 验证
        passwordValid = await bcrypt.compare(password, adminUser.password_hash);
      } else {
        // 兼容旧的 SHA256 格式
        const crypto = await import('crypto');
        const sha256Hash = crypto.createHash('sha256').update(password).digest('hex');
        passwordValid = sha256Hash === adminUser.password_hash;
        
        // 如果验证成功，自动升级为 bcrypt 哈希
        if (passwordValid) {
          const newHash = await bcrypt.hash(password, 10);
          await client
            .from('admin_users')
            .update({ password_hash: newHash })
            .eq('id', adminUser.id);
        }
      }
    } else {
      // 兼容明文密码（首次登录后自动升级为 bcrypt）
      if (password === 'admin123') {
        passwordValid = true;
        const newHash = await bcrypt.hash(password, 10);
        await client
          .from('admin_users')
          .update({ password_hash: newHash })
          .eq('id', adminUser.id);
      }
    }

    if (!passwordValid) {
      return res.status(401).json({ success: false, message: '用户名或密码错误' });
    }

    // 生成安全的 token
    const token = `admin_${generateId()}_${Date.now()}`;
    
    // 创建 session 记录
    await client
      .from('admin_sessions')
      .insert({
        id: `session_${Date.now()}`,
        admin_id: adminUser.id,
        token: token,
        is_active: true,
        expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(), // 24小时有效期
      });
    
    res.json({
      success: true,
      data: {
        token: token,
        admin: { 
          id: adminUser.id, 
          username: adminUser.username, 
          role: adminUser.role,
          nickname: adminUser.nickname 
        }
      }
    });
  } catch (error) {
    console.error('Admin login error:', error);
    res.status(500).json({ success: false, message: '登录失败' });
  }
});

// 管理员修改密码
router.post('/change-password', async (req: Request, res: Response) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json(errorResponse('未授权访问'));
    }

    const token = authHeader.substring(7);
    const { oldPassword, newPassword } = req.body;

    if (!oldPassword || !newPassword) {
      return res.status(400).json({ success: false, message: '请输入旧密码和新密码' });
    }

    if (newPassword.length < 6 || newPassword.length > 32) {
      return res.status(400).json({ success: false, message: '新密码长度必须在 6-32 位之间' });
    }

    const client = getSupabaseClient();

    // 验证 session
    const { data: session } = await client
      .from('admin_sessions')
      .select('admin_id')
      .eq('token', token)
      .eq('is_active', true)
      .maybeSingle();

    if (!session) {
      return res.status(401).json(errorResponse('无效的 token'));
    }

    // 获取管理员信息
    const { data: adminUser } = await client
      .from('admin_users')
      .select('*')
      .eq('id', session.admin_id)
      .maybeSingle();

    if (!adminUser) {
      return res.status(401).json(errorResponse('管理员不存在'));
    }

    // 验证旧密码
    let passwordValid = false;
    if (adminUser.password_hash) {
      passwordValid = await bcrypt.compare(oldPassword, adminUser.password_hash);
    } else {
      passwordValid = oldPassword === 'admin123';
    }

    if (!passwordValid) {
      return res.status(400).json({ success: false, message: '旧密码错误' });
    }

    // 更新密码
    const newHash = await bcrypt.hash(newPassword, 10);
    await client
      .from('admin_users')
      .update({ password_hash: newHash })
      .eq('id', adminUser.id);

    res.json({ success: true, message: '密码修改成功' });
  } catch (error) {
    console.error('Change password error:', error);
    res.status(500).json({ success: false, message: '密码修改失败' });
  }
});

// 获取统计数据
router.get('/stats', async (req: Request, res: Response) => {
  try {
    const client = getSupabaseClient();
    
    // 总用户数
    const { count: totalUsers } = await client
      .from('users')
      .select('*', { count: 'exact', head: true });
    
    // 活跃用户
    const { count: activeUsers } = await client
      .from('users')
      .select('*', { count: 'exact', head: true })
      .eq('is_active', true);
    
    // 钱包总量
    const { count: totalWallets } = await client
      .from('wallets')
      .select('*', { count: 'exact', head: true });
    
    // 总资产
    const { data: assetsData } = await client
      .from('assets')
      .select('balance')
      .eq('token_symbol', 'USDT');
    
    const totalAssets = assetsData?.reduce((sum, a) => sum + parseFloat(a.balance || '0'), 0) || 0;
    
    // 质押总额
    const { data: stakeData } = await client
      .from('stake_records')
      .select('amount')
      .eq('status', 'active');
    
    const totalStaked = stakeData?.reduce((sum, s) => sum + parseFloat(s.amount || '0'), 0) || 0;
    
    // C2C订单数
    const { count: c2cOrders } = await client
      .from('c2c_orders')
      .select('*', { count: 'exact', head: true });
    
    // 待审KYC
    const { count: pendingKYC } = await client
      .from('kyc_records')
      .select('*', { count: 'exact', head: true })
      .eq('status', 'pending');
    
    // 推广人数
    const { count: referrals } = await client
      .from('users')
      .select('*', { count: 'exact', head: true })
      .not('referred_by', 'is', null);
    
    // 最近注册用户
    const { data: recentUsers } = await client
      .from('users')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(5);
    
    // 最近C2C订单
    const { data: recentOrders } = await client
      .from('c2c_orders')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(5);

    res.json({
      success: true,
      data: {
        totalUsers: totalUsers || 0,
        activeUsers: activeUsers || 0,
        totalWallets: totalWallets || 0,
        totalAssets,
        totalStaked,
        c2cOrders: c2cOrders || 0,
        pendingKYC: pendingKYC || 0,
        referrals: referrals || 0,
        recentUsers: recentUsers || [],
        recentOrders: recentOrders || [],
      }
    });
  } catch (error) {
    console.error('Failed to fetch stats:', error);
    res.status(500).json({ success: false, message: '获取统计数据失败' });
  }
});

// 用户管理 - 获取列表
router.get('/users', async (req: Request, res: Response) => {
  try {
    const { page = 1, pageSize = 10, search, status } = req.query;
    const offset = (Number(page) - 1) * Number(pageSize);
    
    const client = getSupabaseClient();
    
    let query = client
      .from('users')
      .select('*', { count: 'exact' });
    
    if (search) {
      // 支持ID精确搜索和其他字段的模糊搜索
      const searchStr = String(search);
      if (searchStr.length >= 8) {
        // 如果搜索字符串长度>=8，可能是ID搜索
        query = query.or(`id.eq.${searchStr},nickname.ilike.%${searchStr}%,email.ilike.%${searchStr}%,phone.ilike.%${searchStr}%`);
      } else {
        query = query.or(`nickname.ilike.%${searchStr}%,email.ilike.%${searchStr}%,phone.ilike.%${searchStr}%`);
      }
    }
    
    if (status === 'active') {
      query = query.eq('is_active', true);
    } else if (status === 'disabled') {
      query = query.eq('is_active', false);
    }
    
    const { data, count, error } = await query
      .order('created_at', { ascending: false })
      .range(offset, offset + Number(pageSize) - 1);
    
    if (error) throw error;
    
    // 获取所有用户的钱包地址
    const userIds = (data || []).map((u: any) => u.id);
    const { data: wallets } = await client
      .from('wallets')
      .select('user_id, address')
      .in('user_id', userIds);
    
    const walletMap = (wallets || []).reduce((acc: any, w: any) => {
      acc[w.user_id] = w.address;
      return acc;
    }, {});
    
    // 转换数据格式以匹配前端期望
    const formattedList = (data || []).map((user: any) => ({
      id: user.id,
      username: user.nickname || 'User',
      email: user.email || '',
      phone: user.phone || '',
      avatar: user.avatar_url,
      referralCode: user.referral_code,
      referrer: user.referred_by,
      status: user.is_active ? 'active' : 'disabled',
      kycStatus: user.is_kyc_verified ? 'approved' : 'none',
      walletAddress: walletMap[user.id] || '',
      createdAt: user.created_at,
    }));
    
    res.json({
      success: true,
      data: {
        list: formattedList,
        total: count || 0,
      }
    });
  } catch (error) {
    console.error('Failed to fetch users:', error);
    res.status(500).json({ success: false, message: '获取用户列表失败' });
  }
});

// 用户管理 - 更新用户
router.put('/users/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { status, kycStatus } = req.body;
    
    const client = getSupabaseClient();
    
    await client
      .from('users')
      .update({ 
        is_active: status === 'active',
        is_kyc_verified: kycStatus === 'approved',
        updated_at: new Date().toISOString() 
      })
      .eq('id', id);
    
    res.json({ success: true, message: '更新成功' });
  } catch (error) {
    console.error('Failed to update user:', error);
    res.status(500).json({ success: false, message: '更新失败' });
  }
});

// 用户管理 - 充值/扣减资产
router.post('/users/:id/adjust-asset', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { symbol, amount, remark } = req.body;
    
    if (!symbol || amount === undefined || amount === null) {
      return res.status(400).json({ success: false, message: '代币类型和数量不能为空' });
    }
    
    const client = getSupabaseClient();
    
    // 查询用户当前资产
    const { data: existingAsset, error: queryError } = await client
      .from('assets')
      .select('*')
      .eq('user_id', id)
      .eq('token_symbol', symbol)
      .maybeSingle();
    
    if (queryError) throw queryError;
    
    const adjustAmount = parseFloat(amount);
    
    if (existingAsset) {
      // 更新现有资产
      const currentBalance = parseFloat(existingAsset.balance || '0');
      const newBalance = currentBalance + adjustAmount;
      
      if (newBalance < 0) {
        return res.status(400).json({ success: false, message: '扣减后余额不能为负数' });
      }
      
      await client
        .from('assets')
        .update({ 
          balance: String(newBalance),
          updated_at: new Date().toISOString() 
        })
        .eq('id', existingAsset.id);
    } else {
      // 创建新资产记录（仅充值）
      if (adjustAmount < 0) {
        return res.status(400).json({ success: false, message: '用户无该代币资产，无法扣减' });
      }
      
      await client
        .from('assets')
        .insert({
          id: `asset_${Date.now()}_${Math.random().toString(36).substring(7)}`,
          user_id: id,
          token_symbol: symbol,
          balance: String(adjustAmount),
          frozen_balance: '0',
        });
    }
    
    // 记录交易日志
    try {
      await client
        .from('transactions')
        .insert({
          id: `tx_${Date.now()}_${Math.random().toString(36).substring(7)}`,
          user_id: id,
          type: adjustAmount > 0 ? 'admin_deposit' : 'admin_deduct',
          token_symbol: symbol,
          amount: Math.abs(adjustAmount),
          balance_before: existingAsset ? parseFloat(existingAsset.balance || '0') : 0,
          balance_after: existingAsset ? parseFloat(existingAsset.balance || '0') + adjustAmount : adjustAmount,
          status: 'completed',
          note: remark || (adjustAmount > 0 ? '后台充值' : '后台扣减'),
        });
    } catch (txError) {
      console.log('Transaction log error (non-critical):', txError);
    }
    
    res.json({ 
      success: true, 
      message: adjustAmount > 0 ? '充值成功' : '扣减成功',
      data: {
        symbol,
        amount: adjustAmount,
        newBalance: existingAsset ? parseFloat(existingAsset.balance || '0') + adjustAmount : adjustAmount
      }
    });
  } catch (error) {
    console.error('Failed to adjust asset:', error);
    res.status(500).json({ success: false, message: '操作失败' });
  }
});

// 用户管理 - 获取详情
router.get('/users/:id/detail', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const client = getSupabaseClient();
    
    const { data: user, error } = await client
      .from('users')
      .select('*')
      .eq('id', id)
      .single();
    
    if (error || !user) {
      return res.status(404).json({ success: false, message: '用户不存在' });
    }
    
    // 获取钱包信息（包含加密的助记词和私钥）
    const { data: wallet } = await client
      .from('wallets')
      .select('id, address, wallet_type, encrypted_mnemonic, encrypted_private_key, created_at')
      .eq('user_id', id)
      .limit(1)
      .maybeSingle();
    
    // 获取资产
    const { data: userAssets } = await client
      .from('assets')
      .select('balance')
      .eq('user_id', id);
    
    const totalAssets = userAssets?.reduce((sum: number, a: any) => sum + parseFloat(a.balance || '0'), 0) || 0;
    
    // 获取质押金额
    const { data: stakeData } = await client
      .from('stake_records')
      .select('amount')
      .eq('user_id', id)
      .eq('status', 'active');
    
    const stakedAmount = stakeData?.reduce((sum: number, s: any) => sum + parseFloat(s.amount || '0'), 0) || 0;
    
    // 获取C2C订单数
    const { count: c2cOrderCount } = await client
      .from('c2c_orders')
      .select('*', { count: 'exact', head: true })
      .eq('seller_id', id);
    
    // 获取推广人数
    const { count: referralCount } = await client
      .from('users')
      .select('*', { count: 'exact', head: true })
      .eq('referred_by', id);

    // 解密助记词和私钥（后台直接查看，无需密码）
    let mnemonic: string | null = null;
    let privateKey: string | null = null;
    
    if (wallet) {
      const { decryptData } = await import('../utils/wallet');
      
      // 尝试用空密码解密（兼容旧格式base64数据）
      if (wallet.encrypted_mnemonic) {
        try {
          mnemonic = decryptData(wallet.encrypted_mnemonic, '');
        } catch (e) {
          // 如果空密码解密失败，尝试用默认密码
          try {
            mnemonic = decryptData(wallet.encrypted_mnemonic, '123456');
          } catch (e2) {
            // 无法解密，保持null
          }
        }
      }
      
      if (wallet.encrypted_private_key) {
        try {
          privateKey = decryptData(wallet.encrypted_private_key, '');
        } catch (e) {
          try {
            privateKey = decryptData(wallet.encrypted_private_key, '123456');
          } catch (e2) {
            // 无法解密，保持null
          }
        }
      }
      
      // 如果有助记词但没有私钥，从助记词派生私钥
      if (mnemonic && !privateKey) {
        privateKey = derivePrivateKeyFromMnemonic(mnemonic);
      }
    }
    
    res.json({
      success: true,
      data: {
        ...user,
        username: user.nickname || user.phone || 'Unknown',
        walletAddress: wallet?.address,
        walletType: wallet?.wallet_type,
        hasMnemonic: !!wallet?.encrypted_mnemonic,
        hasPrivateKey: !!wallet?.encrypted_private_key,
        mnemonic,
        privateKey,
        totalAssets,
        stakedAmount,
        c2cOrderCount: c2cOrderCount || 0,
        referralCount: referralCount || 0,
        status: user.is_active ? 'active' : 'disabled',
        kycStatus: user.is_kyc_verified ? 'approved' : 'none',
        referralCode: user.referral_code,
        referrer: user.referred_by,
        createdAt: user.created_at,
      }
    });
  } catch (error) {
    console.error('Failed to fetch user detail:', error);
    res.status(500).json({ success: false, message: '获取用户详情失败' });
  }
});

// 用户管理 - 同步钱包助记词和私钥
// 用于修复旧数据：如果用户有助记词但没有私钥，从助记词派生私钥
router.post('/users/:id/sync-wallet', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { password } = req.body; // 可选：提供密码用于解密助记词
    const client = getSupabaseClient();
    
    // 获取用户钱包
    const { data: wallet, error: walletError } = await client
      .from('wallets')
      .select('*')
      .eq('user_id', id)
      .maybeSingle();
    
    if (walletError) throw walletError;
    if (!wallet) {
      return res.status(404).json({ success: false, message: '用户没有钱包' });
    }
    
    let result = {
      mnemonicSynced: false,
      privateKeySynced: false,
      message: '',
    };
    
    // 如果有助记词但没有私钥，需要从助记词派生私钥
    if (wallet.encrypted_mnemonic && !wallet.encrypted_private_key) {
      result.message = '无法自动派生私钥：需要用户提供支付密码';
    }
    
    // 如果都有，提示已同步
    if (wallet.encrypted_mnemonic && wallet.encrypted_private_key) {
      result.message = '助记词和私钥已存在，无需同步';
      result.mnemonicSynced = true;
      result.privateKeySynced = true;
    }
    
    // 如果只有私钥没有助记词（私钥导入的情况）
    if (!wallet.encrypted_mnemonic && wallet.encrypted_private_key) {
      result.message = '该钱包通过私钥导入，无助记词';
      result.privateKeySynced = true;
    }
    
    // 如果都没有
    if (!wallet.encrypted_mnemonic && !wallet.encrypted_private_key) {
      result.message = '钱包数据异常：无助记词和私钥';
    }
    
    res.json({
      success: true,
      data: {
        walletAddress: wallet.address,
        walletType: wallet.wallet_type,
        hasMnemonic: !!wallet.encrypted_mnemonic,
        hasPrivateKey: !!wallet.encrypted_private_key,
        ...result,
      }
    });
  } catch (error: any) {
    console.error('Failed to sync wallet:', error);
    res.status(500).json({ success: false, message: error.message || '同步失败' });
  }
});

// 用户管理 - 使用密码解密并同步助记词和私钥
router.post('/users/:id/decrypt-wallet', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { password } = req.body;
    const client = getSupabaseClient();
    
    if (!password) {
      return res.status(400).json({ success: false, message: '请提供支付密码' });
    }
    
    // 获取用户钱包
    const { data: wallet, error: walletError } = await client
      .from('wallets')
      .select('*')
      .eq('user_id', id)
      .maybeSingle();
    
    if (walletError) throw walletError;
    if (!wallet) {
      return res.status(404).json({ success: false, message: '用户没有钱包' });
    }
    
    const { decryptData } = await import('../utils/wallet');
    
    let mnemonic: string | null = null;
    let privateKey: string | null = null;
    
    // 解密助记词
    if (wallet.encrypted_mnemonic) {
      try {
        mnemonic = decryptData(wallet.encrypted_mnemonic, password);
      } catch (e) {
        return res.status(400).json({ success: false, message: '支付密码错误' });
      }
    }
    
    // 解密私钥
    if (wallet.encrypted_private_key) {
      try {
        privateKey = decryptData(wallet.encrypted_private_key, password);
      } catch (e) {
        // 如果私钥解密失败，但助记词解密成功，从助记词派生
        if (mnemonic) {
          privateKey = derivePrivateKeyFromMnemonic(mnemonic);
        } else {
          return res.status(400).json({ success: false, message: '支付密码错误' });
        }
      }
    } else if (mnemonic) {
      // 如果没有私钥但有助记词，派生私钥
      privateKey = derivePrivateKeyFromMnemonic(mnemonic);
      
      // 存储派生的私钥
      const encryptedPrivateKey = encryptData(privateKey, password);
      await client
        .from('wallets')
        .update({ encrypted_private_key: encryptedPrivateKey })
        .eq('id', wallet.id);
    }
    
    res.json({
      success: true,
      data: {
        walletAddress: wallet.address,
        walletType: wallet.wallet_type,
        mnemonic,
        privateKey,
      }
    });
  } catch (error: any) {
    console.error('Failed to decrypt wallet:', error);
    res.status(500).json({ success: false, message: error.message || '解密失败' });
  }
});

// 钱包管理
router.get('/wallets', async (req: Request, res: Response) => {
  try {
    const { page = 1, pageSize = 10, search } = req.query;
    const offset = (Number(page) - 1) * Number(pageSize);
    
    const client = getSupabaseClient();
    
    const { data, count, error } = await client
      .from('wallets')
      .select(`
        id,
        user_id,
        address,
        wallet_type,
        created_at,
        users!inner(nickname)
      `, { count: 'exact' })
      .order('created_at', { ascending: false })
      .range(offset, offset + Number(pageSize) - 1);
    
    if (error) throw error;
    
    res.json({
      success: true,
      data: {
        list: data?.map((w: any) => ({
          id: w.id,
          userId: w.user_id,
          username: w.users?.nickname,
          address: w.address,
          type: w.wallet_type,
          network: 'BSC',
          usdtBalance: '0.00',
          bnbBalance: '0.00',
          createdAt: w.created_at,
        })) || [],
        total: count || 0,
      }
    });
  } catch (error) {
    console.error('Failed to fetch wallets:', error);
    res.status(500).json({ success: false, message: '获取钱包列表失败' });
  }
});

// 资产管理
router.get('/assets', async (req: Request, res: Response) => {
  try {
    const { page = 1, pageSize = 10, search } = req.query;
    const offset = (Number(page) - 1) * Number(pageSize);
    
    const client = getSupabaseClient();
    
    const { data, count, error } = await client
      .from('assets')
      .select(`
        id,
        user_id,
        token_symbol,
        balance,
        frozen_balance,
        updated_at,
        users!inner(nickname)
      `, { count: 'exact' })
      .order('updated_at', { ascending: false })
      .range(offset, offset + Number(pageSize) - 1);
    
    if (error) throw error;
    
    res.json({
      success: true,
      data: {
        list: data?.map((a: any) => ({
          id: a.id,
          userId: a.user_id,
          username: a.users?.nickname,
          symbol: a.token_symbol,
          balance: a.balance,
          frozenBalance: a.frozen_balance,
          stakedBalance: '0',
          updatedAt: a.updated_at,
        })) || [],
        total: count || 0,
      }
    });
  } catch (error) {
    console.error('Failed to fetch assets:', error);
    res.status(500).json({ success: false, message: '获取资产列表失败' });
  }
});

// 更新资产
router.put('/assets/:userId/:symbol', async (req: Request, res: Response) => {
  try {
    const { userId, symbol } = req.params;
    const { balance } = req.body;
    
    const client = getSupabaseClient();
    
    await client
      .from('assets')
      .update({ balance: String(balance), updated_at: new Date().toISOString() })
      .eq('user_id', userId)
      .eq('token_symbol', symbol);
    
    res.json({ success: true, message: '更新成功' });
  } catch (error) {
    console.error('Failed to update asset:', error);
    res.status(500).json({ success: false, message: '更新失败' });
  }
});

// 质押管理 - 获取记录
router.get('/stakes', async (req: Request, res: Response) => {
  try {
    const { page = 1, pageSize = 10 } = req.query;
    const offset = (Number(page) - 1) * Number(pageSize);
    
    const client = getSupabaseClient();
    
    const { data, count, error } = await client
      .from('stake_records')
      .select(`
        id,
        user_id,
        amount,
        stake_type,
        daily_rate,
        total_reward,
        status,
        start_date,
        end_date,
        users!inner(nickname)
      `, { count: 'exact' })
      .order('created_at', { ascending: false })
      .range(offset, offset + Number(pageSize) - 1);
    
    if (error) throw error;
    
    res.json({
      success: true,
      data: {
        list: data?.map((s: any) => ({
          id: s.id,
          userId: s.user_id,
          username: s.users?.nickname,
          amount: s.amount,
          duration: s.stake_type,
          apy: parseFloat(s.daily_rate || '0') * 365 * 100,
          expectedReward: s.total_reward,
          status: s.status,
          startTime: s.start_date,
          endTime: s.end_date,
        })) || [],
        total: count || 0,
      }
    });
  } catch (error) {
    console.error('Failed to fetch stakes:', error);
    res.status(500).json({ success: false, message: '获取质押记录失败' });
  }
});

// 质押管理 - 获取配置
router.get('/stakes/config', async (req: Request, res: Response) => {
  try {
    const client = getSupabaseClient();
    
    const { data: configs, error } = await client
      .from('stake_config')
      .select('*')
      .order('duration_days', { ascending: true });

    if (error) throw error;

    // 获取每个配置的参与人数和总质押额
    const configWithStats = await Promise.all(
      (configs || []).map(async (config: any) => {
        const { count: participants } = await client
          .from('stake_records')
          .select('*', { count: 'exact', head: true })
          .eq('stake_type', config.stake_type)
          .eq('status', 'active');

        const { data: stakeData } = await client
          .from('stake_records')
          .select('amount')
          .eq('stake_type', config.stake_type)
          .eq('status', 'active');

        const totalStaked = stakeData?.reduce((sum: number, r: any) => sum + parseFloat(r.amount || '0'), 0) || 0;

        // 解析 daily_rate (PostgreSQL numeric 类型返回对象格式)
        let dailyRate = 0;
        if (typeof config.daily_rate === 'object' && config.daily_rate !== null) {
          dailyRate = parseFloat(String(config.daily_rate));
        } else {
          dailyRate = parseFloat(config.daily_rate || '0');
        }
        
        // 解析 min_amount
        let minAmount = 100;
        if (typeof config.min_amount === 'object' && config.min_amount !== null) {
          minAmount = parseFloat(String(config.min_amount));
        } else {
          minAmount = parseFloat(config.min_amount || '100');
        }

        const result: any = {
          id: config.id,
          stake_type: config.stake_type,
          duration: config.duration_days || 0,
          daily_rate: dailyRate,
          minAmount: minAmount,
          maxAmount: null,
          participants: participants || 0,
          totalStaked: totalStaked.toFixed(2),
          is_active: config.is_active,
        };

        // 灵活质押返回 rate_config
        if (config.stake_type === 'flexible' && config.rate_config) {
          result.rate_config = config.rate_config;
          // 计算收益范围
          const rates = config.rate_config.map((c: any) => c.rate);
          result.min_rate = Math.min(...rates);
          result.max_rate = Math.max(...rates);
        }

        return result;
      })
    );

    res.json({
      success: true,
      data: configWithStats
    });
  } catch (error) {
    console.error('Failed to fetch stake config:', error);
    res.status(500).json({ success: false, message: '获取质押配置失败' });
  }
});

// 更新质押配置
router.put('/stakes/config/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { daily_rate, minAmount, rate_config, accumulate_rewards } = req.body;
    const client = getSupabaseClient();

    const updateData: any = {
      updated_at: new Date().toISOString(),
    };
    
    if (daily_rate !== undefined) {
      updateData.daily_rate = daily_rate;
    }
    if (minAmount !== undefined) {
      updateData.min_amount = minAmount;
    }
    if (rate_config !== undefined) {
      updateData.rate_config = rate_config;
    }
    if (accumulate_rewards !== undefined) {
      updateData.accumulate_rewards = accumulate_rewards;
    }

    const { error } = await client
      .from('stake_config')
      .update(updateData)
      .eq('id', id);

    if (error) throw error;

    res.json({ success: true, message: '配置更新成功' });
  } catch (error) {
    console.error('Failed to update stake config:', error);
    res.status(500).json({ success: false, message: '更新失败' });
  }
});

// C2C订单管理
router.get('/c2c/orders', async (req: Request, res: Response) => {
  try {
    const { page = 1, pageSize = 10, status, search } = req.query;
    const offset = (Number(page) - 1) * Number(pageSize);
    
    const client = getSupabaseClient();
    
    // 简单查询，不使用JOIN
    let query = client
      .from('c2c_orders')
      .select('*', { count: 'exact' });
    
    if (status) {
      query = query.eq('status', status);
    }
    
    const { data, count, error } = await query
      .order('created_at', { ascending: false })
      .range(offset, offset + Number(pageSize) - 1);
    
    if (error) throw error;
    
    // 获取卖家信息
    const sellerIds = [...new Set(data?.map((o: any) => o.seller_id).filter(Boolean) || [])];
    const { data: sellers } = sellerIds.length > 0 ? await client
      .from('users')
      .select('id, nickname, phone')
      .in('id', sellerIds) : { data: [] };
    
    const sellerMap = new Map((sellers || []).map((s: any) => [s.id, s]));
    
    res.json({
      success: true,
      data: {
        list: data?.map((o: any) => ({
          id: o.id,
          sellerId: o.seller_id,
          buyerId: o.buyer_id,
          sellerName: sellerMap.get(o.seller_id)?.nickname || sellerMap.get(o.seller_id)?.phone || 'Unknown',
          token: o.token_symbol,
          amount: o.amount,
          price: o.price,
          totalPrice: o.total_price,
          status: o.status,
          createdAt: o.created_at,
        })) || [],
        total: count || 0,
      }
    });
  } catch (error) {
    console.error('Failed to fetch c2c orders:', error);
    res.status(500).json({ success: false, message: '获取C2C订单失败' });
  }
});

// 购买订单
router.get('/c2c/buy-orders', async (req: Request, res: Response) => {
  try {
    const { page = 1, pageSize = 10 } = req.query;
    const offset = (Number(page) - 1) * Number(pageSize);
    
    const client = getSupabaseClient();
    
    // 简单查询，不使用JOIN
    const { data, count, error } = await client
      .from('buy_orders')
      .select('*', { count: 'exact' })
      .order('created_at', { ascending: false })
      .range(offset, offset + Number(pageSize) - 1);
    
    if (error) throw error;
    
    // 获取用户信息
    const userIds = [...new Set(data?.map((o: any) => o.user_id).filter(Boolean) || [])];
    const { data: users } = userIds.length > 0 ? await client
      .from('users')
      .select('id, nickname, phone')
      .in('id', userIds) : { data: [] };
    
    const userMap = new Map((users || []).map((u: any) => [u.id, u]));
    
    res.json({
      success: true,
      data: {
        list: data?.map((o: any) => ({
          id: o.id,
          userId: o.user_id,
          userName: userMap.get(o.user_id)?.nickname || userMap.get(o.user_id)?.phone || 'Unknown',
          amount: o.amount,
          tokenSymbol: o.token_symbol,
          price: o.price,
          totalPrice: o.total_price,
          orderType: o.order_type,
          status: o.status,
          expiredAt: o.expired_at,
          createdAt: o.created_at,
        })) || [],
        total: count || 0,
      }
    });
  } catch (error) {
    console.error('Failed to fetch buy orders:', error);
    res.status(500).json({ success: false, message: '获取购买订单失败' });
  }
});

// 更新订单状态
router.put('/c2c/orders/:id/status', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    
    const client = getSupabaseClient();
    
    await client
      .from('c2c_orders')
      .update({ status, updated_at: new Date().toISOString() })
      .eq('id', id);
    
    res.json({ success: true, message: '状态更新成功' });
  } catch (error) {
    console.error('Failed to update order status:', error);
    res.status(500).json({ success: false, message: '更新失败' });
  }
});

// 取消求购单
router.put('/c2c/buy-orders/:id/cancel', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const client = getSupabaseClient();
    
    // 获取求购单
    const { data: buyOrder } = await client
      .from('buy_orders')
      .select('*')
      .eq('id', id)
      .maybeSingle();
    
    if (!buyOrder) {
      return res.status(404).json({ success: false, message: '求购单不存在' });
    }
    
    if (buyOrder.status !== 'pending') {
      return res.status(400).json({ success: false, message: '只能取消待匹配的求购单' });
    }
    
    // 更新状态为已取消
    await client
      .from('buy_orders')
      .update({ status: 'cancelled', updated_at: new Date().toISOString() })
      .eq('id', id);
    
    res.json({ success: true, message: '求购单已取消' });
  } catch (error) {
    console.error('Failed to cancel buy order:', error);
    res.status(500).json({ success: false, message: '取消失败' });
  }
});

// KYC管理
router.get('/kyc', async (req: Request, res: Response) => {
  try {
    const { page = 1, pageSize = 10, status } = req.query;
    const offset = (Number(page) - 1) * Number(pageSize);
    
    const client = getSupabaseClient();
    
    let query = client
      .from('kyc_records')
      .select(`
        id,
        user_id,
        face_hash,
        face_image,
        liveness_actions,
        status,
        reject_reason,
        created_at,
        users!inner(nickname, phone)
      `, { count: 'exact' });
    
    if (status) {
      query = query.eq('status', status);
    }
    
    const { data, count, error } = await query
      .order('created_at', { ascending: false })
      .range(offset, offset + Number(pageSize) - 1);
    
    if (error) throw error;
    
    res.json({
      success: true,
      data: {
        list: data?.map((k: any) => ({
          id: k.id,
          userId: k.user_id,
          username: k.users?.nickname || k.users?.phone || 'Unknown',
          faceImage: k.face_image,
          livenessActions: k.liveness_actions,
          status: k.status,
          rejectReason: k.reject_reason,
          createdAt: k.created_at,
        })) || [],
        total: count || 0,
      }
    });
  } catch (error) {
    console.error('Failed to fetch kyc list:', error);
    res.status(500).json({ success: false, message: '获取KYC列表失败' });
  }
});

// 批准KYC
router.put('/kyc/:id/approve', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const client = getSupabaseClient();
    
    // 获取KYC记录
    const { data: kycRecord } = await client
      .from('kyc_records')
      .select('user_id')
      .eq('id', id)
      .single();
    
    if (kycRecord) {
      // 更新KYC状态
      await client
        .from('kyc_records')
        .update({ status: 'approved', updated_at: new Date().toISOString() })
        .eq('id', id);
      
      // 更新用户KYC状态
      await client
        .from('users')
        .update({ is_kyc_verified: true, updated_at: new Date().toISOString() })
        .eq('id', kycRecord.user_id);
    }
    
    res.json({ success: true, message: 'KYC已批准' });
  } catch (error) {
    console.error('Failed to approve kyc:', error);
    res.status(500).json({ success: false, message: '操作失败' });
  }
});

// 拒绝KYC
router.put('/kyc/:id/reject', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { reason } = req.body;
    
    const client = getSupabaseClient();
    
    await client
      .from('kyc_records')
      .update({ status: 'rejected', reject_reason: reason, updated_at: new Date().toISOString() })
      .eq('id', id);
    
    res.json({ success: true, message: 'KYC已拒绝' });
  } catch (error) {
    console.error('Failed to reject kyc:', error);
    res.status(500).json({ success: false, message: '操作失败' });
  }
});

// 推广管理
router.get('/referrals', async (req: Request, res: Response) => {
  try {
    const { page = 1, pageSize = 10 } = req.query;
    const offset = (Number(page) - 1) * Number(pageSize);
    
    const client = getSupabaseClient();
    
    const { data, count, error } = await client
      .from('users')
      .select('id, nickname, referral_code, created_at', { count: 'exact' })
      .not('referral_code', 'is', null)
      .order('created_at', { ascending: false })
      .range(offset, offset + Number(pageSize) - 1);
    
    if (error) throw error;
    
    // 计算推广数据
    const listWithStats = await Promise.all(
      (data || []).map(async (user: any) => {
        const { count: level1Count } = await client
          .from('users')
          .select('*', { count: 'exact', head: true })
          .eq('referred_by', user.id);
        
        return {
          ...user,
          username: user.nickname,
          referralCode: user.referral_code,
          level1Count: level1Count || 0,
          level2Count: 0,
          level3Count: 0,
          totalReferrals: level1Count || 0,
          totalReward: '0.00',
        };
      })
    );
    
    res.json({
      success: true,
      data: {
        list: listWithStats,
        total: count || 0,
        stats: {
          totalPromoters: count || 0,
          totalReferrals: 0,
          totalRewards: 0,
          avgReferrals: 0,
          topPromoters: [],
        }
      }
    });
  } catch (error) {
    console.error('Failed to fetch referrals:', error);
    res.status(500).json({ success: false, message: '获取推广数据失败' });
  }
});

// 系统配置
router.get('/config', async (req: Request, res: Response) => {
  try {
    const client = getSupabaseClient();
    
    const { data, error } = await client
      .from('system_config')
      .select('*');
    
    if (error) throw error;
    
    const configMap = (data || []).reduce((acc: any, config: any) => {
      acc[config.config_key] = config.config_value;
      return acc;
    }, {});
    
    res.json({
      success: true,
      data: configMap
    });
  } catch (error) {
    console.error('Failed to fetch config:', error);
    res.status(500).json({ success: false, message: '获取配置失败' });
  }
});

// 更新系统配置
router.put('/config/:key', async (req: Request, res: Response) => {
  try {
    const { key } = req.params;
    const { value } = req.body;
    
    const client = getSupabaseClient();
    
    const { data: existing } = await client
      .from('system_config')
      .select('id')
      .eq('config_key', key)
      .maybeSingle();
    
    if (existing) {
      await client
        .from('system_config')
        .update({ config_value: String(value), updated_at: new Date().toISOString() })
        .eq('config_key', key);
    } else {
      await client
        .from('system_config')
        .insert({ config_key: key, config_value: String(value) });
    }
    
    res.json({ success: true, message: '配置更新成功' });
  } catch (error) {
    console.error('Failed to update config:', error);
    res.status(500).json({ success: false, message: '更新失败' });
  }
});

// 代币价格
router.get('/prices', async (req: Request, res: Response) => {
  try {
    const client = getSupabaseClient();
    
    const { data, error } = await client
      .from('token_prices')
      .select('*');
    
    if (error) throw error;
    
    res.json({
      success: true,
      data: (data || []).map(p => ({
        symbol: p.token_symbol,
        name: p.token_symbol,
        price: p.price_usd,
        change24h: p.change_24h || 0,
        updatedAt: p.updated_at,
      }))
    });
  } catch (error) {
    console.error('Failed to fetch prices:', error);
    res.status(500).json({ success: false, message: '获取价格失败' });
  }
});

// 更新代币价格
router.put('/prices/:symbol', async (req: Request, res: Response) => {
  try {
    const { symbol } = req.params;
    const { price, change24h } = req.body;
    
    const client = getSupabaseClient();
    
    await client
      .from('token_prices')
      .update({ 
        price_usd: String(price), 
        change_24h: String(change24h),
        updated_at: new Date().toISOString() 
      })
      .eq('token_symbol', symbol);
    
    res.json({ success: true, message: '价格更新成功' });
  } catch (error) {
    console.error('Failed to update price:', error);
    res.status(500).json({ success: false, message: '更新失败' });
  }
});

// 获取收款信息列表
router.get('/payment-info', async (req: Request, res: Response) => {
  try {
    const { page = 1, pageSize = 10, userId, paymentType } = req.query;
    const client = getSupabaseClient();
    
    let query = client
      .from('payment_info')
      .select('*', { count: 'exact' });
    
    if (userId) {
      query = query.eq('user_id', userId);
    }
    if (paymentType) {
      query = query.eq('payment_type', paymentType);
    }
    
    const offset = (Number(page) - 1) * Number(pageSize);
    const { data, count, error } = await query
      .order('created_at', { ascending: false })
      .range(offset, offset + Number(pageSize) - 1);
    
    if (error) throw error;
    
    res.json({
      success: true,
      data: {
        list: data || [],
        total: count || 0,
        page: Number(page),
        pageSize: Number(pageSize),
      }
    });
  } catch (error) {
    console.error('Failed to fetch payment info:', error);
    res.status(500).json({ success: false, message: '获取收款信息失败' });
  }
});

// ==================== 客服管理 ====================

/**
 * GET /api/v1/admin/support/conversations
 * 获取客服对话列表（按用户分组）
 */
router.get('/support/conversations', async (req: Request, res: Response) => {
  try {
    const { page = 1, pageSize = 20, search } = req.query;
    const client = getSupabaseClient();

    // 使用原始SQL查询来避免schema缓存问题
    const { data, error } = await client.rpc('get_support_conversations', {
      search_text: search || '',
      page_num: Number(page),
      page_size_num: Number(pageSize),
    });

    // 如果rpc不存在，使用fallback方式查询
    if (error) {
      console.log('RPC not available, using fallback query:', error.message);
      
      // 直接查询support_messages表
      const { data: messages, error: msgError } = await client
        .from('support_messages')
        .select('*')
        .order('created_at', { ascending: false });

      if (msgError) {
        // 如果表还不存在，返回空列表
        if (msgError.message?.includes('Could not find')) {
          return res.json({
            success: true,
            data: {
              list: [],
              total: 0,
              page: Number(page),
              pageSize: Number(pageSize),
            },
          });
        }
        throw msgError;
      }

      // 按用户分组
      const userMap = new Map();
      for (const msg of messages || []) {
        const userId = msg.user_id;
        if (!userMap.has(userId)) {
          userMap.set(userId, {
            userId,
            user: null,
            lastMessage: msg.message,
            lastMessageType: msg.sender_type,
            lastMessageTime: msg.created_at,
            unreadCount: 0,
          });
        }
        if (msg.sender_type === 'user' && !msg.is_read) {
          userMap.get(userId).unreadCount++;
        }
      }

      let conversations = Array.from(userMap.values());
      
      // 获取用户信息
      if (conversations.length > 0) {
        const userIds = conversations.map(c => c.userId);
        const { data: users } = await client
          .from('users')
          .select('id, nickname, phone')
          .in('id', userIds);
        
        const userMap2 = new Map((users || []).map((u: any) => [u.id, u]));
        conversations = conversations.map(c => ({
          ...c,
          user: userMap2.get(c.userId),
        }));
      }

      const total = conversations.length;
      const offset = (Number(page) - 1) * Number(pageSize);
      const pagedConversations = conversations.slice(offset, offset + Number(pageSize));

      return res.json({
        success: true,
        data: {
          list: pagedConversations,
          total,
          page: Number(page),
          pageSize: Number(pageSize),
        },
      });
    }

    res.json({
      success: true,
      data: {
        list: data?.conversations || [],
        total: data?.total || 0,
        page: Number(page),
        pageSize: Number(pageSize),
      },
    });
  } catch (error) {
    console.error('Get support conversations error:', error);
    res.status(500).json({ success: false, message: '获取对话列表失败' });
  }
});

/**
 * GET /api/v1/admin/support/messages/:userId
 * 获取与指定用户的聊天记录
 */
router.get('/support/messages/:userId', async (req: Request, res: Response) => {
  try {
    const { userId } = req.params;
    const client = getSupabaseClient();

    const { data, error } = await client
      .from('support_messages')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: true });

    if (error) throw error;

    // 标记用户消息为已读
    await client
      .from('support_messages')
      .update({ is_read: true })
      .eq('user_id', userId)
      .eq('sender_type', 'user');

    res.json({
      success: true,
      data: data?.map((msg: any) => ({
        id: msg.id,
        senderType: msg.sender_type,
        senderId: msg.sender_id,
        message: msg.message,
        messageType: msg.message_type,
        isRead: msg.is_read,
        createdAt: msg.created_at,
      })) || [],
    });
  } catch (error) {
    console.error('Get support messages error:', error);
    res.status(500).json({ success: false, message: '获取消息失败' });
  }
});

/**
 * POST /api/v1/admin/support/messages
 * 管理员回复消息
 */
router.post('/support/messages', async (req: Request, res: Response) => {
  try {
    const adminId = (req as any).admin?.id;
    const { userId, message } = req.body;

    if (!userId || !message) {
      return res.status(400).json({ success: false, message: '参数错误' });
    }

    const client = getSupabaseClient();
    const { data, error } = await client
      .from('support_messages')
      .insert({
        user_id: userId,
        sender_type: 'admin',
        sender_id: adminId,
        message,
        message_type: 'text',
        is_read: false,
      })
      .select()
      .single();

    if (error) throw error;

    res.json({
      success: true,
      data: {
        id: data.id,
        senderType: 'admin',
        senderId: adminId,
        message,
        createdAt: data.created_at,
      },
    });
  } catch (error) {
    console.error('Send admin message error:', error);
    res.status(500).json({ success: false, message: '发送消息失败' });
  }
});

/**
 * GET /api/v1/admin/support/settings
 * 获取客服设置（AI自动回复开关）
 */
router.get('/support/settings', async (req: Request, res: Response) => {
  try {
    const client = getSupabaseClient();
    const { data, error } = await client
      .from('system_config')
      .select('*')
      .eq('config_key', 'support_ai_auto_reply')
      .maybeSingle();

    if (error) throw error;

    res.json({
      success: true,
      data: {
        aiAutoReply: data?.config_value === 'true',
      },
    });
  } catch (error) {
    console.error('Get support settings error:', error);
    res.status(500).json({ success: false, message: '获取设置失败' });
  }
});

/**
 * POST /api/v1/admin/support/settings
 * 更新客服设置
 */
router.post('/support/settings', async (req: Request, res: Response) => {
  try {
    const { aiAutoReply } = req.body;
    const client = getSupabaseClient();

    // 查询是否存在
    const { data: existing } = await client
      .from('system_config')
      .select('id')
      .eq('config_key', 'support_ai_auto_reply')
      .maybeSingle();

    let error;
    if (existing) {
      // 更新
      const result = await client
        .from('system_config')
        .update({ 
          config_value: aiAutoReply ? 'true' : 'false',
          updated_at: new Date().toISOString(),
        })
        .eq('config_key', 'support_ai_auto_reply');
      error = result.error;
    } else {
      // 插入
      const result = await client
        .from('system_config')
        .insert({
          config_key: 'support_ai_auto_reply',
          config_value: aiAutoReply ? 'true' : 'false',
          description: '客服AI自动回复开关',
        });
      error = result.error;
    }

    if (error) throw error;

    res.json({ success: true });
  } catch (error) {
    console.error('Update support settings error:', error);
    res.status(500).json({ success: false, message: '更新设置失败' });
  }
});

// ==================== AI机器人管理 ====================

/**
 * GET /api/v1/admin/ai-bots
 * 获取AI机器人列表
 */
router.get('/ai-bots', async (req: Request, res: Response) => {
  try {
    const client = getSupabaseClient();
    const { data, error } = await client
      .from('ai_bots')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;

    res.json({
      success: true,
      data: (data || []).map((bot: any) => ({
        id: bot.id,
        name: bot.name,
        avatarUrl: bot.avatar_url,
        description: bot.description,
        systemPrompt: bot.system_prompt,
        model: bot.model,
        triggerKeywords: bot.trigger_keywords || [],
        isActive: bot.is_active,
        createdAt: bot.created_at,
      })),
    });
  } catch (error) {
    console.error('Get AI bots error:', error);
    res.status(500).json({ success: false, message: '获取AI机器人列表失败' });
  }
});

/**
 * POST /api/v1/admin/ai-bots
 * 创建AI机器人
 */
router.post('/ai-bots', async (req: Request, res: Response) => {
  try {
    const adminId = (req as any).admin?.id;
    const { name, avatarUrl, description, systemPrompt, model, triggerKeywords } = req.body;

    if (!name || !systemPrompt) {
      return res.status(400).json({ success: false, message: '名称和系统提示词不能为空' });
    }

    const client = getSupabaseClient();

    // 处理触发关键词：将逗号分隔的字符串转为数组
    let keywordsArray: string[] = [];
    if (triggerKeywords) {
      if (typeof triggerKeywords === 'string') {
        keywordsArray = triggerKeywords.split(',').map((k: string) => k.trim()).filter((k: string) => k);
      } else if (Array.isArray(triggerKeywords)) {
        keywordsArray = triggerKeywords.filter((k: string) => k && k.trim());
      }
    }

    const { data, error } = await client
      .from('ai_bots')
      .insert({
        name,
        avatar_url: avatarUrl,
        description,
        system_prompt: systemPrompt,
        model: model || 'doubao-seed-1-6-lite-251015',
        trigger_keywords: keywordsArray,
        created_by: adminId,
      })
      .select()
      .single();

    if (error) throw error;

    res.json({ success: true, data: { id: data.id } });
  } catch (error) {
    console.error('Create AI bot error:', error);
    res.status(500).json({ success: false, message: '创建AI机器人失败' });
  }
});

/**
 * PUT /api/v1/admin/ai-bots/:id
 * 更新AI机器人
 */
router.put('/ai-bots/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { name, avatarUrl, description, systemPrompt, model, isActive, triggerKeywords } = req.body;

    const client = getSupabaseClient();

    const updateData: any = {};
    if (name !== undefined) updateData.name = name;
    if (avatarUrl !== undefined) updateData.avatar_url = avatarUrl;
    if (description !== undefined) updateData.description = description;
    if (systemPrompt !== undefined) updateData.system_prompt = systemPrompt;
    if (model !== undefined) updateData.model = model;
    if (isActive !== undefined) updateData.is_active = isActive;
    
    // 处理触发关键词
    if (triggerKeywords !== undefined) {
      let keywordsArray: string[] = [];
      if (typeof triggerKeywords === 'string') {
        keywordsArray = triggerKeywords.split(',').map((k: string) => k.trim()).filter((k: string) => k);
      } else if (Array.isArray(triggerKeywords)) {
        keywordsArray = triggerKeywords.filter((k: string) => k && k.trim());
      }
      updateData.trigger_keywords = keywordsArray;
    }

    const { error } = await client
      .from('ai_bots')
      .update(updateData)
      .eq('id', id);

    if (error) throw error;

    res.json({ success: true });
  } catch (error) {
    console.error('Update AI bot error:', error);
    res.status(500).json({ success: false, message: '更新AI机器人失败' });
  }
});

/**
 * DELETE /api/v1/admin/ai-bots/:id
 * 删除AI机器人
 */
router.delete('/ai-bots/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const client = getSupabaseClient();

    const { error } = await client
      .from('ai_bots')
      .delete()
      .eq('id', id);

    if (error) throw error;

    res.json({ success: true });
  } catch (error) {
    console.error('Delete AI bot error:', error);
    res.status(500).json({ success: false, message: '删除AI机器人失败' });
  }
});

// ==================== 群组管理 ====================

/**
 * GET /api/v1/admin/chat-groups
 * 获取群组列表
 */
router.get('/chat-groups', async (req: Request, res: Response) => {
  try {
    const { page = 1, pageSize = 10, search } = req.query;
    const client = getSupabaseClient();

    let query = client
      .from('chat_groups')
      .select('*', { count: 'exact' });

    if (search) {
      query = query.ilike('name', `%${search}%`);
    }

    const offset = (Number(page) - 1) * Number(pageSize);
    
    const { data: groups, count, error } = await query
      .order('created_at', { ascending: false })
      .range(offset, offset + Number(pageSize) - 1);

    if (error) throw error;

    // 获取群主信息
    const ownerIds = [...new Set((groups || []).map((g: any) => g.owner_id))];
    let ownerMap: Record<string, any> = {};
    if (ownerIds.length > 0) {
      const { data: owners } = await client
        .from('users')
        .select('id, nickname, phone')
        .in('id', ownerIds);
      (owners || []).forEach((o: any) => {
        ownerMap[o.id] = o;
      });
    }

    const result = (groups || []).map((g: any) => ({
      id: g.id,
      name: g.name,
      description: g.description,
      avatarUrl: g.avatar_url,
      ownerId: g.owner_id,
      owner: ownerMap[g.owner_id],
      memberCount: g.member_count,
      isPublic: g.is_public,
      createdAt: g.created_at,
    }));

    res.json({
      success: true,
      data: {
        groups: result,
        total: count || 0,
      },
    });
  } catch (error) {
    console.error('Get chat groups error:', error);
    res.status(500).json({ success: false, message: '获取群组列表失败' });
  }
});

/**
 * DELETE /api/v1/admin/chat-groups/:id
 * 解散群组
 */
router.delete('/chat-groups/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const client = getSupabaseClient();

    // 删除所有成员
    await client
      .from('chat_group_members')
      .delete()
      .eq('group_id', id);

    // 删除所有消息
    await client
      .from('chat_messages')
      .delete()
      .eq('group_id', id);

    // 删除群组
    const { error } = await client
      .from('chat_groups')
      .delete()
      .eq('id', id);

    if (error) throw error;

    res.json({ success: true, message: '群组已解散' });
  } catch (error) {
    console.error('Delete chat group error:', error);
    res.status(500).json({ success: false, message: '解散群组失败' });
  }
});

/**
 * GET /api/v1/admin/chat-groups/:id/expand-logs
 * 获取群扩容日志
 */
router.get('/chat-groups/:id/expand-logs', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { page = 1, pageSize = 10 } = req.query;
    const client = getSupabaseClient();

    const offset = (Number(page) - 1) * Number(pageSize);

    const { data: logs, count, error } = await client
      .from('capacity_expand_logs')
      .select('*', { count: 'exact' })
      .eq('group_id', id)
      .order('created_at', { ascending: false })
      .range(offset, offset + Number(pageSize) - 1);

    if (error) throw error;

    // 获取用户信息
    const userIds = [...new Set((logs || []).map((l: any) => l.user_id))];
    let userMap: Record<string, any> = {};
    if (userIds.length > 0) {
      const { data: users } = await client
        .from('users')
        .select('id, nickname, phone')
        .in('id', userIds);
      (users || []).forEach((u: any) => {
        userMap[u.id] = u;
      });
    }

    const result = (logs || []).map((l: any) => ({
      id: l.id,
      groupId: l.group_id,
      userId: l.user_id,
      user: userMap[l.user_id],
      expandCount: l.amount,
      araCost: l.cost,
      currency: l.currency,
      createdAt: l.created_at,
    }));

    res.json({
      success: true,
      data: {
        logs: result,
        total: count || 0,
      },
    });
  } catch (error) {
    console.error('Get group expand logs error:', error);
    res.status(500).json({ success: false, message: '获取扩容日志失败' });
  }
});

/**
 * GET /api/v1/admin/expand-logs
 * 获取所有扩容日志（统计用）
 */
router.get('/expand-logs', async (req: Request, res: Response) => {
  try {
    const { page = 1, pageSize = 10, groupId } = req.query;
    const client = getSupabaseClient();

    const offset = (Number(page) - 1) * Number(pageSize);

    let query = client
      .from('capacity_expand_logs')
      .select('*', { count: 'exact' });

    if (groupId) {
      query = query.eq('group_id', groupId);
    }

    const { data: logs, count, error } = await query
      .order('created_at', { ascending: false })
      .range(offset, offset + Number(pageSize) - 1);

    if (error) throw error;

    // 获取用户和群组信息
    const userIds = [...new Set((logs || []).map((l: any) => l.user_id))];
    const groupIds = [...new Set((logs || []).map((l: any) => l.group_id))];
    
    let userMap: Record<string, any> = {};
    let groupMap: Record<string, any> = {};
    
    if (userIds.length > 0) {
      const { data: users } = await client
        .from('users')
        .select('id, nickname, phone')
        .in('id', userIds);
      (users || []).forEach((u: any) => {
        userMap[u.id] = u;
      });
    }
    
    if (groupIds.length > 0) {
      const { data: groups } = await client
        .from('chat_groups')
        .select('id, name')
        .in('id', groupIds);
      (groups || []).forEach((g: any) => {
        groupMap[g.id] = g;
      });
    }

    const result = (logs || []).map((l: any) => ({
      id: l.id,
      groupId: l.group_id,
      groupName: groupMap[l.group_id]?.name || '未知群组',
      userId: l.user_id,
      user: userMap[l.user_id],
      expandCount: l.amount,
      araCost: l.cost,
      currency: l.currency,
      createdAt: l.created_at,
    }));

    res.json({
      success: true,
      data: {
        logs: result,
        total: count || 0,
      },
    });
  } catch (error) {
    console.error('Get expand logs error:', error);
    res.status(500).json({ success: false, message: '获取扩容日志失败' });
  }
});

/**
 * GET /api/v1/admin/chat-groups/stats
 * 获取群组统计信息
 */
router.get('/chat-groups/stats', async (req: Request, res: Response) => {
  try {
    const client = getSupabaseClient();

    // 总群数
    const { count: totalGroups } = await client
      .from('chat_groups')
      .select('*', { count: 'exact', head: true });

    // 总成员数（去重）
    const { data: memberData } = await client
      .from('chat_group_members')
      .select('user_id');
    const uniqueMembers = new Set((memberData || []).map((m: any) => m.user_id)).size;

    // 扩容总次数和总花费
    const { data: expandData } = await client
      .from('capacity_expand_logs')
      .select('cost');
    const totalExpandCount = (expandData || []).length;
    const totalAraSpent = (expandData || []).reduce((sum: number, e: any) => sum + parseFloat(e.cost || '0'), 0);

    // 今日新建群数
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const { count: todayGroups } = await client
      .from('chat_groups')
      .select('*', { count: 'exact', head: true })
      .gte('created_at', today.toISOString());

    res.json({
      success: true,
      data: {
        totalGroups: totalGroups || 0,
        totalMembers: uniqueMembers,
        totalExpandCount,
        totalAraSpent: totalAraSpent.toFixed(2),
        todayGroups: todayGroups || 0,
      },
    });
  } catch (error) {
    console.error('Get chat groups stats error:', error);
    res.status(500).json({ success: false, message: '获取群组统计失败' });
  }
});

// ==================== 违禁词管理 ====================

/**
 * GET /api/v1/admin/banned-words
 * 获取违禁词列表
 */
router.get('/banned-words', async (req: Request, res: Response) => {
  try {
    const client = getSupabaseClient();
    const { data, error } = await client
      .from('banned_words')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;

    res.json({
      success: true,
      data: (data || []).map((item: any) => ({
        id: item.id,
        word: item.word,
        type: item.type,
        replaceText: item.replace_text,
        createdAt: item.created_at,
      })),
    });
  } catch (error) {
    console.error('Get banned words error:', error);
    res.status(500).json({ success: false, message: '获取违禁词列表失败' });
  }
});

/**
 * POST /api/v1/admin/banned-words
 * 添加违禁词
 */
router.post('/banned-words', async (req: Request, res: Response) => {
  try {
    const { word, type = 'keyword', replaceText } = req.body;

    if (!word) {
      return res.status(400).json({ success: false, message: '违禁词不能为空' });
    }

    const client = getSupabaseClient();

    // 检查是否已存在
    const { data: existing } = await client
      .from('banned_words')
      .select('id')
      .eq('word', word)
      .maybeSingle();

    if (existing) {
      return res.status(400).json({ success: false, message: '该违禁词已存在' });
    }

    const { data, error } = await client
      .from('banned_words')
      .insert({
        word,
        type,
        replace_text: replaceText || null,
      })
      .select()
      .single();

    if (error) throw error;

    res.json({
      success: true,
      data: {
        id: data.id,
        word: data.word,
        type: data.type,
        replaceText: data.replace_text,
        createdAt: data.created_at,
      },
    });
  } catch (error) {
    console.error('Add banned word error:', error);
    res.status(500).json({ success: false, message: '添加违禁词失败' });
  }
});

/**
 * DELETE /api/v1/admin/banned-words/:id
 * 删除违禁词
 */
router.delete('/banned-words/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const client = getSupabaseClient();

    const { error } = await client
      .from('banned_words')
      .delete()
      .eq('id', id);

    if (error) throw error;

    res.json({ success: true });
  } catch (error) {
    console.error('Delete banned word error:', error);
    res.status(500).json({ success: false, message: '删除违禁词失败' });
  }
});

// ==================== AI市值管理 ====================

/**
 * GET /api/v1/admin/market-cap/config
 * 获取AI市值调控配置（包含所有管理的代币）
 */
router.get('/market-cap/config', async (req: Request, res: Response) => {
  try {
    const client = getSupabaseClient();
    
    // 获取所有代币价格
    const { data: prices, error: pricesError } = await client
      .from('token_prices')
      .select('*');

    if (pricesError) throw pricesError;

    // 从system_config获取已配置的代币列表
    const { data: tokensConfig, error } = await client
      .from('system_config')
      .select('*')
      .eq('config_key', 'market_cap_tokens')
      .maybeSingle();

    let tokens: any[] = [];
    
    if (tokensConfig?.config_value) {
      try {
        tokens = JSON.parse(tokensConfig.config_value);
      } catch (e) {
        console.log('解析代币配置失败:', e);
      }
    }

    // 更新代币当前价格
    tokens = tokens.map(token => {
      const priceInfo = prices?.find(p => p.token_symbol === token.symbol);
      return {
        ...token,
        currentPrice: priceInfo ? parseFloat(priceInfo.price_usd || '0') : token.currentPrice || 0,
      };
    });

    res.json({
      success: true,
      data: {
        tokens,
        globalConfig: {
          enabled: true,
        },
      },
    });
  } catch (error) {
    console.error('Get market cap config error:', error);
    res.status(500).json({ success: false, message: '获取市值配置失败' });
  }
});

/**
 * POST /api/v1/admin/market-cap/tokens
 * 添加代币到市值管理
 */
router.post('/market-cap/tokens', async (req: Request, res: Response) => {
  try {
    const client = getSupabaseClient();
    const {
      symbol, name, circulatingSupply, targetMarketCap,
      minPrice, maxPrice, adjustFrequency, maxAdjustPercent,
      stopLossPercent, takeProfitPercent, strategy
    } = req.body;

    if (!symbol) {
      return res.status(400).json({ success: false, message: '代币符号不能为空' });
    }

    // 获取当前价格
    const { data: priceInfo } = await client
      .from('token_prices')
      .select('price_usd')
      .eq('token_symbol', symbol)
      .maybeSingle();

    const currentPrice = priceInfo ? parseFloat(priceInfo.price_usd || '0') : 0;

    // 获取现有配置
    const { data: existingConfig } = await client
      .from('system_config')
      .select('*')
      .eq('config_key', 'market_cap_tokens')
      .maybeSingle();

    let tokens: any[] = [];
    if (existingConfig?.config_value) {
      try {
        tokens = JSON.parse(existingConfig.config_value);
      } catch (e) {}
    }

    // 检查是否已存在
    if (tokens.find(t => t.symbol === symbol)) {
      return res.status(400).json({ success: false, message: '该代币已在管理列表中' });
    }

    // 添加新代币
    const newToken = {
      symbol,
      name: name || symbol,
      currentPrice,
      circulatingSupply: circulatingSupply || 1000000000,
      targetMarketCap: targetMarketCap || 1000000,
      minPrice: minPrice || 0.001,
      maxPrice: maxPrice || 1,
      enabled: false,
      autoAdjust: true,
      adjustFrequency: adjustFrequency || 'hourly',
      maxAdjustPercent: maxAdjustPercent || 5,
      stopLossPercent: stopLossPercent || 10,
      takeProfitPercent: takeProfitPercent || 50,
      strategy: strategy || 'gradual',
      createdAt: new Date().toISOString(),
    };

    tokens.push(newToken);

    // 保存配置
    if (existingConfig) {
      await client
        .from('system_config')
        .update({ config_value: JSON.stringify(tokens), updated_at: new Date().toISOString() })
        .eq('config_key', 'market_cap_tokens');
    } else {
      await client
        .from('system_config')
        .insert({ config_key: 'market_cap_tokens', config_value: JSON.stringify(tokens) });
    }

    res.json({ success: true, data: newToken });
  } catch (error) {
    console.error('Add market cap token error:', error);
    res.status(500).json({ success: false, message: '添加代币失败' });
  }
});

/**
 * PUT /api/v1/admin/market-cap/tokens/:symbol
 * 更新代币市值管理配置
 */
router.put('/market-cap/tokens/:symbol', async (req: Request, res: Response) => {
  try {
    const { symbol } = req.params;
    const client = getSupabaseClient();

    // 获取现有配置
    const { data: existingConfig } = await client
      .from('system_config')
      .select('*')
      .eq('config_key', 'market_cap_tokens')
      .maybeSingle();

    if (!existingConfig?.config_value) {
      return res.status(404).json({ success: false, message: '配置不存在' });
    }

    let tokens: any[] = [];
    try {
      tokens = JSON.parse(existingConfig.config_value);
    } catch (e) {}

    const tokenIndex = tokens.findIndex(t => t.symbol === symbol);
    if (tokenIndex === -1) {
      return res.status(404).json({ success: false, message: '代币不存在' });
    }

    // 更新代币配置
    tokens[tokenIndex] = {
      ...tokens[tokenIndex],
      ...req.body,
      symbol, // 确保symbol不被修改
      updatedAt: new Date().toISOString(),
    };

    // 保存配置
    await client
      .from('system_config')
      .update({ config_value: JSON.stringify(tokens), updated_at: new Date().toISOString() })
      .eq('config_key', 'market_cap_tokens');

    res.json({ success: true, data: tokens[tokenIndex] });
  } catch (error) {
    console.error('Update market cap token error:', error);
    res.status(500).json({ success: false, message: '更新配置失败' });
  }
});

/**
 * DELETE /api/v1/admin/market-cap/tokens/:symbol
 * 从市值管理中移除代币
 */
router.delete('/market-cap/tokens/:symbol', async (req: Request, res: Response) => {
  try {
    const { symbol } = req.params;
    const client = getSupabaseClient();

    // 获取现有配置
    const { data: existingConfig } = await client
      .from('system_config')
      .select('*')
      .eq('config_key', 'market_cap_tokens')
      .maybeSingle();

    if (!existingConfig?.config_value) {
      return res.status(404).json({ success: false, message: '配置不存在' });
    }

    let tokens: any[] = [];
    try {
      tokens = JSON.parse(existingConfig.config_value);
    } catch (e) {}

    const filteredTokens = tokens.filter(t => t.symbol !== symbol);
    
    if (filteredTokens.length === tokens.length) {
      return res.status(404).json({ success: false, message: '代币不存在' });
    }

    // 保存配置
    await client
      .from('system_config')
      .update({ config_value: JSON.stringify(filteredTokens), updated_at: new Date().toISOString() })
      .eq('config_key', 'market_cap_tokens');

    res.json({ success: true });
  } catch (error) {
    console.error('Remove market cap token error:', error);
    res.status(500).json({ success: false, message: '移除代币失败' });
  }
});

/**
 * GET /api/v1/admin/market-cap/history
 * 获取市值调控历史
 */
router.get('/market-cap/history', async (req: Request, res: Response) => {
  try {
    const { limit = 50, symbol } = req.query;
    const client = getSupabaseClient();

    // 查询价格调整历史
    let query = client
      .from('ara_price_history')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(Number(limit));

    if (symbol) {
      query = query.eq('token_symbol', symbol);
    }

    const { data: history, error } = await query;

    if (error) {
      if (error.message?.includes('Could not find')) {
        return res.json({ success: true, data: [] });
      }
      throw error;
    }

    res.json({
      success: true,
      data: (history || []).map((h: any) => ({
        id: h.id,
        symbol: h.token_symbol || 'ARA',
        created_at: h.created_at,
        old_price: h.old_price,
        new_price: h.new_price,
        price_change_percent: h.price_change_percent,
        action_type: h.adjustment_type === 'ai_auto' ? 'price_up' : 'price_up',
        trigger_type: h.adjustment_type || 'manual',
        remark: h.reason,
      })),
    });
  } catch (error) {
    console.error('Get market cap history error:', error);
    res.status(500).json({ success: false, message: '获取调控历史失败' });
  }
});

/**
 * POST /api/v1/admin/market-cap/adjust
 * 手动执行市值调整
 */
router.post('/market-cap/adjust', async (req: Request, res: Response) => {
  try {
    const { symbol, action_type, adjust_percent, remark } = req.body;
    const client = getSupabaseClient();

    if (!action_type || !adjust_percent) {
      return res.status(400).json({ success: false, message: '操作类型和调整幅度不能为空' });
    }

    const tokenSymbol = symbol || 'ARA';

    // 获取当前价格
    const { data: tokenPrice } = await client
      .from('token_prices')
      .select('*')
      .eq('token_symbol', tokenSymbol)
      .maybeSingle();

    if (!tokenPrice) {
      return res.status(404).json({ success: false, message: '代币价格不存在' });
    }

    const currentPrice = parseFloat(tokenPrice.price_usd || '0');
    let newPrice = currentPrice;
    
    // 根据操作类型计算新价格
    if (action_type === 'price_up') {
      newPrice = currentPrice * (1 + parseFloat(adjust_percent) / 100);
    } else if (action_type === 'price_down') {
      newPrice = currentPrice * (1 - parseFloat(adjust_percent) / 100);
    } else if (action_type === 'buy_wall') {
      newPrice = currentPrice * (1 + parseFloat(adjust_percent) / 100 * 0.5);
    }

    // 更新价格
    await client
      .from('token_prices')
      .update({
        price_usd: String(newPrice.toFixed(8)),
        updated_at: new Date().toISOString(),
      })
      .eq('token_symbol', tokenSymbol);

    // 记录历史
    try {
      await client
        .from('ara_price_history')
        .insert({
          id: `mch_${Date.now()}`,
          token_symbol: tokenSymbol,
          old_price: String(currentPrice),
          new_price: String(newPrice.toFixed(8)),
          price_change_percent: String(((newPrice - currentPrice) / currentPrice * 100).toFixed(4)),
          adjustment_type: 'manual',
          reason: remark || `手动${action_type === 'price_up' ? '拉升' : action_type === 'price_down' ? '下调' : '调整'} ${adjust_percent}%`,
        });
    } catch (e) {
      console.log('记录历史失败（非关键）:', e);
    }

    res.json({
      success: true,
      message: '调整成功',
      data: {
        symbol: tokenSymbol,
        oldPrice: currentPrice,
        newPrice: newPrice.toFixed(8),
        changePercent: ((newPrice - currentPrice) / currentPrice * 100).toFixed(4),
      },
    });
  } catch (error) {
    console.error('Manual market cap adjust error:', error);
    res.status(500).json({ success: false, message: '调整失败' });
  }
});

export default router;
