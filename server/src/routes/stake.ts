import { Router } from 'express';
import type { Request, Response } from 'express';
import { getSupabaseClient } from '../storage/database/supabase-client';
import { generateId, successResponse, errorResponse } from '../utils';

const router = Router();

/**
 * 获取质押配置
 * GET /api/v1/stake/config
 */
router.get('/config', async (req: Request, res: Response) => {
  try {
    const client = getSupabaseClient();
    const { data: configs, error } = await client
      .from('stake_config')
      .select('*')
      .eq('is_active', true)
      .order('duration_days', { ascending: true });

    if (error) throw error;

    res.json(successResponse({ configs }));
  } catch (error: any) {
    console.error('Get stake config error:', error);
    res.status(500).json(errorResponse(error.message || '获取质押配置失败'));
  }
});

/**
 * 获取用户质押列表
 * GET /api/v1/stake/my-stakes
 * Headers: Authorization: Bearer <token>
 */
router.get('/my-stakes', async (req: Request, res: Response) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json(errorResponse('未授权访问'));
    }

    const token = authHeader.substring(7);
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

    // 获取质押记录
    const { data: stakes, error } = await client
      .from('stake_records')
      .select('*')
      .eq('user_id', session.user_id)
      .order('created_at', { ascending: false });

    if (error) throw error;

    // 获取待领取收益
    const { data: pendingRewards } = await client
      .from('stake_rewards')
      .select('*')
      .eq('user_id', session.user_id)
      .eq('status', 'pending');

    const totalPendingReward = pendingRewards?.reduce(
      (sum, r) => sum + parseFloat(r.amount), 0
    ) || 0;

    res.json(successResponse({
      stakes,
      pending_rewards: pendingRewards,
      total_pending_reward: totalPendingReward.toFixed(8),
    }));
  } catch (error: any) {
    console.error('Get my stakes error:', error);
    res.status(500).json(errorResponse(error.message || '获取质押列表失败'));
  }
});

/**
 * 创建质押
 * POST /api/v1/stake/create
 * Headers: Authorization: Bearer <token>
 * Body: { stake_type, amount }
 */
router.post('/create', async (req: Request, res: Response) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json(errorResponse('未授权访问'));
    }

    const token = authHeader.substring(7);
    const { stake_type, amount } = req.body;
    const client = getSupabaseClient();

    if (!stake_type || !amount) {
      return res.status(400).json(errorResponse('参数不完整'));
    }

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

    // 获取质押配置
    const { data: config } = await client
      .from('stake_config')
      .select('*')
      .eq('stake_type', stake_type)
      .eq('is_active', true)
      .maybeSingle();

    if (!config) {
      return res.status(400).json(errorResponse('无效的质押类型'));
    }

    const stakeAmount = parseFloat(amount);
    if (stakeAmount < parseFloat(config.min_amount)) {
      return res.status(400).json(errorResponse(`最低起投金额: ${config.min_amount}`));
    }

    // 检查余额
    const { data: asset } = await client
      .from('assets')
      .select('*')
      .eq('user_id', session.user_id)
      .eq('token_symbol', 'PLATFORM')
      .maybeSingle();

    if (!asset || parseFloat(asset.balance) < stakeAmount) {
      return res.status(400).json(errorResponse('余额不足'));
    }

    // 计算结束日期
    const startDate = new Date();
    let endDate = null;
    if (config.duration_days) {
      endDate = new Date(startDate.getTime() + config.duration_days * 24 * 60 * 60 * 1000);
    }

    // 创建质押记录
    const stakeId = generateId();
    const { error: stakeError } = await client
      .from('stake_records')
      .insert({
        id: stakeId,
        user_id: session.user_id,
        stake_type,
        amount: amount.toString(),
        daily_rate: config.daily_rate,
        start_date: startDate.toISOString(),
        end_date: endDate?.toISOString(),
        status: 'active',
      });

    if (stakeError) throw stakeError;

    // 扣除余额
    const newBalance = parseFloat(asset.balance) - stakeAmount;
    await client
      .from('assets')
      .update({ 
        balance: newBalance.toString(),
        updated_at: new Date().toISOString(),
      })
      .eq('id', asset.id);

    // 记录交易
    await client.from('transactions').insert({
      user_id: session.user_id,
      type: 'stake',
      amount: `-${amount}`,
      token_symbol: 'PLATFORM',
      balance_before: asset.balance,
      balance_after: newBalance.toString(),
      related_id: stakeId,
      status: 'completed',
    });

    // 更新推荐统计
    await updateReferralStats(session.user_id, stakeAmount, client);

    res.json(successResponse({
      stake: {
        id: stakeId,
        stake_type,
        amount,
        daily_rate: config.daily_rate,
        start_date: startDate,
        end_date: endDate,
      },
    }, '质押成功'));
  } catch (error: any) {
    console.error('Create stake error:', error);
    res.status(500).json(errorResponse(error.message || '质押失败'));
  }
});

/**
 * 领取收益
 * POST /api/v1/stake/claim-rewards
 * Headers: Authorization: Bearer <token>
 */
router.post('/claim-rewards', async (req: Request, res: Response) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json(errorResponse('未授权访问'));
    }

    const token = authHeader.substring(7);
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

    // 获取待领取收益
    const { data: pendingRewards, error: rewardsError } = await client
      .from('stake_rewards')
      .select('*')
      .eq('user_id', session.user_id)
      .eq('status', 'pending');

    if (rewardsError) throw rewardsError;

    if (!pendingRewards || pendingRewards.length === 0) {
      return res.status(400).json(errorResponse('没有待领取的收益'));
    }

    const totalReward = pendingRewards.reduce(
      (sum, r) => sum + parseFloat(r.amount), 0
    );

    // 更新收益状态
    await client
      .from('stake_rewards')
      .update({ 
        status: 'claimed',
        claimed_at: new Date().toISOString(),
      })
      .eq('user_id', session.user_id)
      .eq('status', 'pending');

    // 增加余额
    const { data: asset } = await client
      .from('assets')
      .select('*')
      .eq('user_id', session.user_id)
      .eq('token_symbol', 'PLATFORM')
      .maybeSingle();

    if (asset) {
      const newBalance = parseFloat(asset.balance) + totalReward;
      await client
        .from('assets')
        .update({ 
          balance: newBalance.toString(),
          updated_at: new Date().toISOString(),
        })
        .eq('id', asset.id);

      // 记录交易
      await client.from('transactions').insert({
        user_id: session.user_id,
        type: 'reward',
        amount: totalReward.toString(),
        token_symbol: 'PLATFORM',
        balance_before: asset.balance,
        balance_after: newBalance.toString(),
        status: 'completed',
      });
    }

    res.json(successResponse({
      claimed_amount: totalReward.toFixed(8),
    }, '领取成功'));
  } catch (error: any) {
    console.error('Claim rewards error:', error);
    res.status(500).json(errorResponse(error.message || '领取失败'));
  }
});

/**
 * 赎回质押（仅活期）
 * POST /api/v1/stake/redeem
 * Headers: Authorization: Bearer <token>
 * Body: { stake_id }
 */
router.post('/redeem', async (req: Request, res: Response) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json(errorResponse('未授权访问'));
    }

    const token = authHeader.substring(7);
    const { stake_id } = req.body;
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

    // 获取质押记录
    const { data: stake } = await client
      .from('stake_records')
      .select('*')
      .eq('id', stake_id)
      .eq('user_id', session.user_id)
      .eq('status', 'active')
      .maybeSingle();

    if (!stake) {
      return res.status(400).json(errorResponse('质押记录不存在或已赎回'));
    }

    // 检查是否可赎回
    if (stake.stake_type !== 'flexible') {
      const now = new Date();
      const endDate = new Date(stake.end_date);
      if (now < endDate) {
        return res.status(400).json(errorResponse('定期质押未到期，不可赎回'));
      }
    }

    // 更新质押状态
    await client
      .from('stake_records')
      .update({ 
        status: 'redeemed',
        updated_at: new Date().toISOString(),
      })
      .eq('id', stake_id);

    // 返还本金
    const { data: asset } = await client
      .from('assets')
      .select('*')
      .eq('user_id', session.user_id)
      .eq('token_symbol', 'PLATFORM')
      .maybeSingle();

    if (asset) {
      const newBalance = parseFloat(asset.balance) + parseFloat(stake.amount);
      await client
        .from('assets')
        .update({ 
          balance: newBalance.toString(),
          updated_at: new Date().toISOString(),
        })
        .eq('id', asset.id);

      // 记录交易
      await client.from('transactions').insert({
        user_id: session.user_id,
        type: 'stake',
        amount: stake.amount,
        token_symbol: 'PLATFORM',
        balance_before: asset.balance,
        balance_after: newBalance.toString(),
        related_id: stake_id,
        note: '质押赎回',
        status: 'completed',
      });
    }

    res.json(successResponse({
      redeemed_amount: stake.amount,
    }, '赎回成功'));
  } catch (error: any) {
    console.error('Redeem stake error:', error);
    res.status(500).json(errorResponse(error.message || '赎回失败'));
  }
});

// 辅助函数：更新推荐统计
async function updateReferralStats(userId: string, stakeAmount: number, client: any) {
  // 获取用户推荐信息
  const { data: user } = await client
    .from('users')
    .select('referred_by')
    .eq('id', userId)
    .maybeSingle();

  if (!user?.referred_by) return;

  // 更新推荐人的直推质押
  const { data: referrerStats } = await client
    .from('referral_stats')
    .select('*')
    .eq('user_id', user.referred_by)
    .maybeSingle();

  if (referrerStats) {
    await client
      .from('referral_stats')
      .update({
        direct_stake: (parseFloat(referrerStats.direct_stake) + stakeAmount).toString(),
        updated_at: new Date().toISOString(),
      })
      .eq('user_id', user.referred_by);
  }
}

export default router;
