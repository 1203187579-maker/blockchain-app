import { Router } from 'express';
import type { Request, Response } from 'express';
import { getSupabaseClient } from '../storage/database/supabase-client';
import { generateId, successResponse, errorResponse } from '../utils';

const router = Router();

// 默认的灵活质押收益配置（10天循环）
const DEFAULT_FLEXIBLE_RATE_CONFIG = [
  { day: 1, rate: 0.6 },
  { day: 2, rate: 0.7 },
  { day: 3, rate: 0.8 },
  { day: 4, rate: 0.9 },
  { day: 5, rate: 1.0 },
  { day: 6, rate: 1.1 },
  { day: 7, rate: 1.2 },
  { day: 8, rate: 1.3 },
  { day: 9, rate: 1.4 },
  { day: 10, rate: 1.5 },
];

/**
 * 计算灵活质押的日收益率（从配置读取）
 * @param stakeDays 质押天数（从1开始）
 * @param rateConfig 收益配置数组
 * @returns 日收益率（小数形式，如 0.006 表示 0.6%）
 */
function getFlexibleDailyRate(stakeDays: number, rateConfig?: any[]): number {
  const config = rateConfig || DEFAULT_FLEXIBLE_RATE_CONFIG;
  // 计算在周期内的天数 (1-10)
  const cycleLength = config.length || 10;
  const dayInCycle = ((stakeDays - 1) % cycleLength) + 1;
  
  // 从配置中查找对应天的收益率
  const dayConfig = config.find((c: any) => c.day === dayInCycle);
  if (dayConfig) {
    return dayConfig.rate / 100; // 转为小数
  }
  
  // 兜底：使用默认计算
  const ratePercent = 0.5 + dayInCycle * 0.1;
  return ratePercent / 100;
}

/**
 * 计算质押天数
 * @param startDate 开始时间
 * @returns 质押天数（从1开始）
 */
function getStakeDays(startDate: Date): number {
  const now = new Date();
  const diffMs = now.getTime() - startDate.getTime();
  const days = Math.floor(diffMs / (24 * 60 * 60 * 1000)) + 1;
  return Math.max(1, days);
}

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

    // 为灵活质押添加收益预览
    const configsWithPreview = (configs || []).map((config: any) => {
      if (config.stake_type === 'flexible') {
        const rateConfig = config.rate_config || DEFAULT_FLEXIBLE_RATE_CONFIG;
        // 生成收益预览
        const ratePreview = rateConfig.map((c: any) => ({
          day: c.day,
          rate: c.rate.toFixed(1) + '%',
        }));
        
        // 生成描述
        const minRate = Math.min(...rateConfig.map((c: any) => c.rate));
        const maxRate = Math.max(...rateConfig.map((c: any) => c.rate));
        const cycleDescription = `每${rateConfig.length}天循环：${minRate}%→${maxRate}%`;
        
        return {
          ...config,
          rate_preview: ratePreview,
          cycle_description: cycleDescription,
          rate_config: rateConfig,
        };
      }
      return config;
    });

    res.json(successResponse({ configs: configsWithPreview }));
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

    // 先计算并生成新的收益
    await calculateAndGenerateRewards(session.user_id, client);

    // 获取灵活质押配置
    const { data: flexibleConfig } = await client
      .from('stake_config')
      .select('rate_config')
      .eq('stake_type', 'flexible')
      .eq('is_active', true)
      .maybeSingle();
    
    const rateConfig = flexibleConfig?.rate_config || DEFAULT_FLEXIBLE_RATE_CONFIG;

    // 获取质押记录
    const { data: stakes, error } = await client
      .from('stake_records')
      .select('*')
      .eq('user_id', session.user_id)
      .order('created_at', { ascending: false });

    if (error) throw error;

    // 为每个活跃质押计算当前收益率和天数
    const stakesWithInfo = (stakes || []).map((stake: any) => {
      if (stake.status === 'active') {
        const stakeDays = getStakeDays(new Date(stake.start_date));
        let currentRate: number;
        
        if (stake.stake_type === 'flexible') {
          currentRate = getFlexibleDailyRate(stakeDays, rateConfig);
        } else {
          currentRate = parseFloat(stake.daily_rate) || 0.006;
        }
        
        return {
          ...stake,
          stake_days: stakeDays,
          current_rate: currentRate,
          current_rate_percent: (currentRate * 100).toFixed(2),
        };
      }
      return stake;
    });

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
      stakes: stakesWithInfo,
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
      .eq('token_symbol', 'ARA')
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
      token_symbol: 'ARA',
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
 * 计算并生成质押收益
 * 灵活质押：按配置的循环收益计算
 * 定期质押：按固定日利率计算
 */
async function calculateAndGenerateRewards(userId: string, client: any) {
  // 获取灵活质押配置
  const { data: flexibleConfig } = await client
    .from('stake_config')
    .select('rate_config')
    .eq('stake_type', 'flexible')
    .eq('is_active', true)
    .maybeSingle();
  
  const rateConfig = flexibleConfig?.rate_config || DEFAULT_FLEXIBLE_RATE_CONFIG;

  // 获取所有活跃的质押记录
  const { data: activeStakes, error } = await client
    .from('stake_records')
    .select('*')
    .eq('user_id', userId)
    .eq('status', 'active');

  if (error || !activeStakes) return { totalNewReward: 0, rewards: [] };

  const rewards: any[] = [];
  let totalNewReward = 0;
  const now = new Date();

  for (const stake of activeStakes) {
    const startDate = new Date(stake.start_date);
    const lastRewardDate = stake.last_reward_date ? new Date(stake.last_reward_date) : startDate;
    
    // 计算需要生成收益的天数
    const lastRewardDay = Math.floor((lastRewardDate.getTime() - startDate.getTime()) / (24 * 60 * 60 * 1000));
    const currentDay = Math.floor((now.getTime() - startDate.getTime()) / (24 * 60 * 60 * 1000));
    
    // 从上次发收益的下一天开始计算
    for (let day = lastRewardDay + 1; day <= currentDay; day++) {
      let dailyRate: number;
      
      if (stake.stake_type === 'flexible') {
        // 灵活质押：从配置读取循环收益
        dailyRate = getFlexibleDailyRate(day + 1, rateConfig);
      } else {
        // 定期质押：固定利率
        dailyRate = parseFloat(stake.daily_rate) || 0.006;
      }
      
      const stakeAmount = parseFloat(stake.amount);
      const dayReward = stakeAmount * dailyRate;
      
      // 生成收益记录
      const rewardDate = new Date(startDate.getTime() + day * 24 * 60 * 60 * 1000);
      const rewardId = generateId();
      
      await client.from('stake_rewards').insert({
        id: rewardId,
        user_id: userId,
        stake_record_id: stake.id,
        amount: dayReward.toFixed(8),
        reward_date: rewardDate.toISOString(),
        status: 'pending',
      });
      
      rewards.push({
        date: rewardDate.toISOString(),
        amount: dayReward.toFixed(8),
        rate: dailyRate * 100,
        day: day + 1,
      });
      
      totalNewReward += dayReward;
    }
    
    // 更新最后收益日期
    if (currentDay > lastRewardDay) {
      await client
        .from('stake_records')
        .update({ 
          last_reward_date: now.toISOString(),
          updated_at: now.toISOString(),
        })
        .eq('id', stake.id);
    }
  }

  return { totalNewReward, rewards };
}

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

    // 先计算并生成新的收益
    await calculateAndGenerateRewards(session.user_id, client);

    // 获取所有待领取收益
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
      .eq('token_symbol', 'ARA')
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
        token_symbol: 'ARA',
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
      .eq('token_symbol', 'ARA')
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
        token_symbol: 'ARA',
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

/**
 * 获取收益记录
 * GET /api/v1/stake/reward-records
 * Headers: Authorization: Bearer <token>
 * Query: page, pageSize
 */
router.get('/reward-records', async (req: Request, res: Response) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json(errorResponse('未授权访问'));
    }

    const token = authHeader.substring(7);
    const { page = 1, pageSize = 20 } = req.query;
    const offset = (Number(page) - 1) * Number(pageSize);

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

    // 获取收益记录（只返回已领取的）
    const { data: rewards, error, count } = await client
      .from('stake_rewards')
      .select('*', { count: 'exact' })
      .eq('user_id', session.user_id)
      .eq('status', 'claimed')
      .order('claimed_at', { ascending: false })
      .range(offset, offset + Number(pageSize) - 1);

    if (error) throw error;

    // 计算总收益
    const { data: allRewards } = await client
      .from('stake_rewards')
      .select('amount')
      .eq('user_id', session.user_id)
      .eq('status', 'claimed');

    const totalClaimed = (allRewards || []).reduce(
      (sum: number, r: any) => sum + parseFloat(r.amount || '0'), 0
    );

    res.json(successResponse({
      records: (rewards || []).map((r: any) => ({
        id: r.id,
        amount: r.amount,
        rewardDate: r.reward_date,
        claimedAt: r.claimed_at,
      })),
      total: count || 0,
      totalClaimed: totalClaimed.toFixed(8),
      page: Number(page),
      pageSize: Number(pageSize),
    }));
  } catch (error: any) {
    console.error('Get reward records error:', error);
    res.status(500).json(errorResponse(error.message || '获取收益记录失败'));
  }
});

export default router;
