import { Router } from 'express';
import type { Request, Response } from 'express';
import { getSupabaseClient } from '../storage/database/supabase-client';
import { 
  generateId, 
  generateReferralCode, 
  hashPassword, 
  generateToken,
  successResponse, 
  errorResponse 
} from '../utils';

const router = Router();

/**
 * 用户注册
 * POST /api/v1/users/register
 * Body: { phone, password, referral_code? }
 */
router.post('/register', async (req: Request, res: Response) => {
  try {
    const { phone, password, referral_code } = req.body;

    if (!phone || !password) {
      return res.status(400).json(errorResponse('手机号和密码不能为空'));
    }

    const client = getSupabaseClient();

    // 检查手机号是否已注册
    const { data: existingUser } = await client
      .from('users')
      .select('id')
      .eq('phone', phone)
      .maybeSingle();

    if (existingUser) {
      return res.status(400).json(errorResponse('手机号已注册'));
    }

    // 查找推荐人
    let referredBy = null;
    if (referral_code) {
      const { data: referrer } = await client
        .from('users')
        .select('id')
        .eq('referral_code', referral_code)
        .maybeSingle();
      if (referrer) {
        referredBy = referrer.id;
      }
    }

    // 创建用户
    const userId = generateId();
    const userReferralCode = generateReferralCode();
    const passwordHash = hashPassword(password);

    const { error: userError } = await client
      .from('users')
      .insert({
        id: userId,
        phone,
        password_hash: passwordHash,
        referral_code: userReferralCode,
        referred_by: referredBy,
      });

    if (userError) {
      throw userError;
    }

    // 创建推荐统计记录
    await client.from('referral_stats').insert({
      user_id: userId,
    });

    // 创建会话
    const token = generateToken();
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7天过期

    await client.from('user_sessions').insert({
      user_id: userId,
      token,
      expires_at: expiresAt.toISOString(),
      is_active: true,
    });

    res.json(successResponse({
      user: {
        id: userId,
        phone,
        referral_code: userReferralCode,
      },
      token,
      expires_at: expiresAt,
    }, '注册成功'));
  } catch (error: any) {
    console.error('Register error:', error);
    res.status(500).json(errorResponse(error.message || '注册失败'));
  }
});

/**
 * 用户登录
 * POST /api/v1/users/login
 * Body: { phone, password }
 */
router.post('/login', async (req: Request, res: Response) => {
  try {
    const { phone, password } = req.body;

    if (!phone || !password) {
      return res.status(400).json(errorResponse('手机号和密码不能为空'));
    }

    const client = getSupabaseClient();
    const passwordHash = hashPassword(password);

    // 验证用户
    const { data: user, error } = await client
      .from('users')
      .select('*')
      .eq('phone', phone)
      .eq('password_hash', passwordHash)
      .maybeSingle();

    if (error || !user) {
      return res.status(401).json(errorResponse('手机号或密码错误'));
    }

    if (!user.is_active) {
      return res.status(403).json(errorResponse('账号已被禁用'));
    }

    // 创建会话
    const token = generateToken();
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

    await client.from('user_sessions').insert({
      user_id: user.id,
      token,
      expires_at: expiresAt.toISOString(),
      is_active: true,
    });

    // 更新最后登录时间
    await client
      .from('users')
      .update({ updated_at: new Date().toISOString() })
      .eq('id', user.id);

    res.json(successResponse({
      user: {
        id: user.id,
        phone: user.phone,
        nickname: user.nickname,
        avatar_url: user.avatar_url,
        referral_code: user.referral_code,
        is_kyc_verified: user.is_kyc_verified,
      },
      token,
      expires_at: expiresAt,
    }, '登录成功'));
  } catch (error: any) {
    console.error('Login error:', error);
    res.status(500).json(errorResponse(error.message || '登录失败'));
  }
});

/**
 * 获取用户信息
 * GET /api/v1/users/me
 * Headers: Authorization: Bearer <token>
 */
router.get('/me', async (req: Request, res: Response) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json(errorResponse('未授权访问'));
    }

    const token = authHeader.substring(7);
    const client = getSupabaseClient();

    // 验证会话
    const { data: session, error: sessionError } = await client
      .from('user_sessions')
      .select('user_id, users(*)')
      .eq('token', token)
      .eq('is_active', true)
      .maybeSingle();

    if (sessionError || !session) {
      return res.status(401).json(errorResponse('无效的 token'));
    }

    const user = session.users as any;

    // 获取推荐统计
    const { data: referralStats } = await client
      .from('referral_stats')
      .select('*')
      .eq('user_id', user.id)
      .maybeSingle();

    res.json(successResponse({
      user: {
        id: user.id,
        phone: user.phone,
        nickname: user.nickname,
        avatar_url: user.avatar_url,
        referral_code: user.referral_code,
        is_kyc_verified: user.is_kyc_verified,
        created_at: user.created_at,
      },
      referral_stats: referralStats,
    }));
  } catch (error: any) {
    console.error('Get user error:', error);
    res.status(500).json(errorResponse(error.message || '获取用户信息失败'));
  }
});

/**
 * 更新用户信息
 * PUT /api/v1/users/me
 * Headers: Authorization: Bearer <token>
 * Body: { nickname?, avatar_url? }
 */
router.put('/me', async (req: Request, res: Response) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json(errorResponse('未授权访问'));
    }

    const token = authHeader.substring(7);
    const { nickname, avatar_url } = req.body;
    const client = getSupabaseClient();

    // 验证会话
    const { data: session } = await client
      .from('user_sessions')
      .select('user_id')
      .eq('token', token)
      .eq('is_active', true)
      .maybeSingle();

    if (!session) {
      return res.status(401).json(errorResponse('无效的 token'));
    }

    // 更新用户信息
    const updateData: any = { updated_at: new Date().toISOString() };
    if (nickname) updateData.nickname = nickname;
    if (avatar_url) updateData.avatar_url = avatar_url;

    const { error } = await client
      .from('users')
      .update(updateData)
      .eq('id', session.user_id);

    if (error) throw error;

    res.json(successResponse(null, '更新成功'));
  } catch (error: any) {
    console.error('Update user error:', error);
    res.status(500).json(errorResponse(error.message || '更新失败'));
  }
});

/**
 * 退出登录
 * POST /api/v1/users/logout
 * Headers: Authorization: Bearer <token>
 */
router.post('/logout', async (req: Request, res: Response) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json(errorResponse('未授权访问'));
    }

    const token = authHeader.substring(7);
    const client = getSupabaseClient();

    // 使会话失效
    await client
      .from('user_sessions')
      .update({ is_active: false })
      .eq('token', token);

    res.json(successResponse(null, '退出成功'));
  } catch (error: any) {
    console.error('Logout error:', error);
    res.status(500).json(errorResponse(error.message || '退出失败'));
  }
});

export default router;
