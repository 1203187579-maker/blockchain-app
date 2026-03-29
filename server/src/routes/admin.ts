import { Router } from 'express';
import type { Request, Response } from 'express';
import { getSupabaseClient } from '../storage/database/supabase-client';
import { generateId, hashPassword, successResponse, errorResponse, getPaginationParams } from '../utils';

const router = Router();

// 简化的管理员认证（实际应使用更安全的方式）
const ADMIN_TOKEN = 'admin_secret_token_2024';

// 管理员认证中间件
const adminAuth = (req: Request, res: Response, next: Function) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || authHeader !== `Bearer ${ADMIN_TOKEN}`) {
    return res.status(401).json(errorResponse('管理员认证失败'));
  }
  next();
};

/**
 * 管理员登录
 * POST /api/v1/admin/login
 * Body: { username, password }
 */
router.post('/login', async (req: Request, res: Response) => {
  try {
    const { username, password } = req.body;
    const client = getSupabaseClient();

    const passwordHash = hashPassword(password);
    const { data: admin, error } = await client
      .from('admin_users')
      .select('*')
      .eq('username', username)
      .eq('password_hash', passwordHash)
      .eq('is_active', true)
      .maybeSingle();

    if (error || !admin) {
      return res.status(401).json(errorResponse('用户名或密码错误'));
    }

    // 更新最后登录时间
    await client
      .from('admin_users')
      .update({ last_login_at: new Date().toISOString() })
      .eq('id', admin.id);

    res.json(successResponse({
      admin: {
        id: admin.id,
        username: admin.username,
        nickname: admin.nickname,
        role: admin.role,
        permissions: admin.permissions,
      },
      token: ADMIN_TOKEN, // 简化处理
    }, '登录成功'));
  } catch (error: any) {
    console.error('Admin login error:', error);
    res.status(500).json(errorResponse(error.message || '登录失败'));
  }
});

// 以下接口需要管理员认证
router.use(adminAuth);

/**
 * 获取用户列表
 * GET /api/v1/admin/users
 * Query: page, limit, search?
 */
router.get('/users', async (req: Request, res: Response) => {
  try {
    const { search } = req.query;
    const { limit, offset } = getPaginationParams(req.query);
    const client = getSupabaseClient();

    let query = client
      .from('users')
      .select('*', { count: 'exact' })
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    if (search) {
      query = query.or(`phone.ilike.%${search}%,nickname.ilike.%${search}%`);
    }

    const { data: users, count, error } = await query;

    if (error) throw error;

    res.json(successResponse({
      users,
      total: count,
      page: parseInt(req.query.page as string) || 1,
      limit,
    }));
  } catch (error: any) {
    console.error('Get admin users error:', error);
    res.status(500).json(errorResponse(error.message || '获取用户列表失败'));
  }
});

/**
 * 获取用户详情
 * GET /api/v1/admin/users/:id
 */
router.get('/users/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const client = getSupabaseClient();

    const { data: user, error } = await client
      .from('users')
      .select(`
        *,
        wallets(*),
        assets(*),
        referral_stats(*),
        stake_records(*),
        kyc_records(*)
      `)
      .eq('id', id)
      .maybeSingle();

    if (error) throw error;

    if (!user) {
      return res.status(404).json(errorResponse('用户不存在'));
    }

    res.json(successResponse({ user }));
  } catch (error: any) {
    console.error('Get admin user error:', error);
    res.status(500).json(errorResponse(error.message || '获取用户详情失败'));
  }
});

/**
 * 调整用户余额
 * POST /api/v1/admin/users/:id/adjust-balance
 * Body: { token_symbol, amount, note }
 */
router.post('/users/:id/adjust-balance', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { token_symbol, amount, note } = req.body;
    const client = getSupabaseClient();

    const adjustAmount = parseFloat(amount);

    // 获取用户资产
    const { data: asset } = await client
      .from('assets')
      .select('*')
      .eq('user_id', id)
      .eq('token_symbol', token_symbol)
      .maybeSingle();

    if (asset) {
      const newBalance = parseFloat(asset.balance) + adjustAmount;
      await client
        .from('assets')
        .update({
          balance: newBalance.toString(),
          updated_at: new Date().toISOString(),
        })
        .eq('id', asset.id);

      // 记录交易
      await client.from('transactions').insert({
        user_id: id,
        type: adjustAmount > 0 ? 'deposit' : 'withdraw',
        amount: Math.abs(adjustAmount).toString(),
        token_symbol,
        balance_before: asset.balance,
        balance_after: newBalance.toString(),
        note: note || '管理员调整',
        status: 'completed',
      });
    } else if (adjustAmount > 0) {
      // 创建新资产
      await client.from('assets').insert({
        user_id: id,
        token_symbol,
        balance: adjustAmount.toString(),
      });

      await client.from('transactions').insert({
        user_id: id,
        type: 'deposit',
        amount: adjustAmount.toString(),
        token_symbol,
        balance_before: '0',
        balance_after: adjustAmount.toString(),
        note: note || '管理员调整',
        status: 'completed',
      });
    }

    res.json(successResponse(null, '余额调整成功'));
  } catch (error: any) {
    console.error('Adjust balance error:', error);
    res.status(500).json(errorResponse(error.message || '调整余额失败'));
  }
});

/**
 * 获取系统配置
 * GET /api/v1/admin/config
 */
router.get('/config', async (req: Request, res: Response) => {
  try {
    const client = getSupabaseClient();
    const { data: configs, error } = await client
      .from('system_config')
      .select('*')
      .order('config_key', { ascending: true });

    if (error) throw error;

    res.json(successResponse({ configs }));
  } catch (error: any) {
    console.error('Get admin config error:', error);
    res.status(500).json(errorResponse(error.message || '获取配置失败'));
  }
});

/**
 * 更新系统配置
 * PUT /api/v1/admin/config
 * Body: { config_key, config_value }
 */
router.put('/config', async (req: Request, res: Response) => {
  try {
    const { config_key, config_value } = req.body;
    const client = getSupabaseClient();

    const { error } = await client
      .from('system_config')
      .update({
        config_value,
        updated_at: new Date().toISOString(),
      })
      .eq('config_key', config_key);

    if (error) throw error;

    res.json(successResponse(null, '配置更新成功'));
  } catch (error: any) {
    console.error('Update config error:', error);
    res.status(500).json(errorResponse(error.message || '更新配置失败'));
  }
});

/**
 * 获取质押配置
 * GET /api/v1/admin/stake-config
 */
router.get('/stake-config', async (req: Request, res: Response) => {
  try {
    const client = getSupabaseClient();
    const { data: configs, error } = await client
      .from('stake_config')
      .select('*')
      .order('stake_type', { ascending: true });

    if (error) throw error;

    res.json(successResponse({ configs }));
  } catch (error: any) {
    console.error('Get stake config error:', error);
    res.status(500).json(errorResponse(error.message || '获取质押配置失败'));
  }
});

/**
 * 更新质押配置
 * PUT /api/v1/admin/stake-config
 * Body: { id, daily_rate?, min_amount?, is_active? }
 */
router.put('/stake-config', async (req: Request, res: Response) => {
  try {
    const { id, daily_rate, min_amount, is_active } = req.body;
    const client = getSupabaseClient();

    const updateData: any = { updated_at: new Date().toISOString() };
    if (daily_rate !== undefined) updateData.daily_rate = daily_rate;
    if (min_amount !== undefined) updateData.min_amount = min_amount;
    if (is_active !== undefined) updateData.is_active = is_active;

    const { error } = await client
      .from('stake_config')
      .update(updateData)
      .eq('id', id);

    if (error) throw error;

    res.json(successResponse(null, '质押配置更新成功'));
  } catch (error: any) {
    console.error('Update stake config error:', error);
    res.status(500).json(errorResponse(error.message || '更新质押配置失败'));
  }
});

/**
 * 获取C2C订单列表
 * GET /api/v1/admin/c2c-orders
 * Query: page, limit, status?
 */
router.get('/c2c-orders', async (req: Request, res: Response) => {
  try {
    const { status } = req.query;
    const { limit, offset } = getPaginationParams(req.query);
    const client = getSupabaseClient();

    let query = client
      .from('c2c_orders')
      .select(`
        *,
        buyer:users!c2c_orders_buyer_id_fkey(id, phone, nickname),
        seller:users!c2c_orders_seller_id_fkey(id, phone, nickname)
      `, { count: 'exact' })
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    if (status) {
      query = query.eq('status', status);
    }

    const { data: orders, count, error } = await query;

    if (error) throw error;

    res.json(successResponse({
      orders,
      total: count,
      page: parseInt(req.query.page as string) || 1,
      limit,
    }));
  } catch (error: any) {
    console.error('Get admin c2c orders error:', error);
    res.status(500).json(errorResponse(error.message || '获取订单列表失败'));
  }
});

/**
 * 获取申诉列表
 * GET /api/v1/admin/appeals
 */
router.get('/appeals', async (req: Request, res: Response) => {
  try {
    const { limit, offset } = getPaginationParams(req.query);
    const client = getSupabaseClient();

    const { data: appeals, count, error } = await client
      .from('appeals')
      .select(`
        *,
        appellant:users!appeals_appellant_id_fkey(id, phone, nickname),
        order:c2c_orders(*)
      `, { count: 'exact' })
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    if (error) throw error;

    res.json(successResponse({
      appeals,
      total: count,
      page: parseInt(req.query.page as string) || 1,
      limit,
    }));
  } catch (error: any) {
    console.error('Get appeals error:', error);
    res.status(500).json(errorResponse(error.message || '获取申诉列表失败'));
  }
});

/**
 * 处理申诉
 * POST /api/v1/admin/appeals/:id/resolve
 * Body: { result, handler_note }
 */
router.post('/appeals/:id/resolve', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { result, handler_note } = req.body;
    const client = getSupabaseClient();

    // 更新申诉状态
    await client
      .from('appeals')
      .update({
        status: 'resolved',
        result,
        handler_note,
        updated_at: new Date().toISOString(),
      })
      .eq('id', id);

    res.json(successResponse(null, '申诉处理成功'));
  } catch (error: any) {
    console.error('Resolve appeal error:', error);
    res.status(500).json(errorResponse(error.message || '处理申诉失败'));
  }
});

/**
 * 获取统计数据
 * GET /api/v1/admin/stats
 */
router.get('/stats', async (req: Request, res: Response) => {
  try {
    const client = getSupabaseClient();

    // 获取用户统计
    const { count: totalUsers } = await client
      .from('users')
      .select('*', { count: 'exact', head: true });

    const { count: kycUsers } = await client
      .from('users')
      .select('*', { count: 'exact', head: true })
      .eq('is_kyc_verified', true);

    // 获取质押统计
    const { data: stakeStats } = await client
      .from('stake_records')
      .select('amount')
      .eq('status', 'active');

    const totalStake = stakeStats?.reduce(
      (sum, s) => sum + parseFloat(s.amount), 0
    ) || 0;

    // 获取交易统计
    const { count: totalOrders } = await client
      .from('c2c_orders')
      .select('*', { count: 'exact', head: true });

    const { count: pendingAppeals } = await client
      .from('appeals')
      .select('*', { count: 'exact', head: true })
      .eq('status', 'pending');

    res.json(successResponse({
      users: {
        total: totalUsers || 0,
        kyc_verified: kycUsers || 0,
      },
      stake: {
        total_amount: totalStake.toFixed(2),
      },
      c2c: {
        total_orders: totalOrders || 0,
        pending_appeals: pendingAppeals || 0,
      },
    }));
  } catch (error: any) {
    console.error('Get admin stats error:', error);
    res.status(500).json(errorResponse(error.message || '获取统计数据失败'));
  }
});

export default router;
