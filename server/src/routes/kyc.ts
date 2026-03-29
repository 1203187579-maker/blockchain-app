import { Router } from 'express';
import type { Request, Response } from 'express';
import { getSupabaseClient } from '../storage/database/supabase-client';
import { generateId, generateFaceHash, successResponse, errorResponse } from '../utils';

const router = Router();

/**
 * 提交KYC认证
 * POST /api/v1/kyc/submit
 * Headers: Authorization: Bearer <token>
 * Body: { face_image, liveness_data }
 */
router.post('/submit', async (req: Request, res: Response) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json(errorResponse('未授权访问'));
    }

    const token = authHeader.substring(7);
    const { face_image, liveness_data } = req.body;
    const client = getSupabaseClient();

    if (!face_image) {
      return res.status(400).json(errorResponse('请提供人脸照片'));
    }

    // 验证会话
    const { data: session } = await client
      .from('user_sessions')
      .select('user_id, users(*)')
      .eq('token', token)
      .eq('is_active', true)
      .maybeSingle();

    if (!session) {
      return res.status(401).json(errorResponse('无效的 token'));
    }

    const user = session.users as any;

    if (user.is_kyc_verified) {
      return res.status(400).json(errorResponse('已完成KYC认证'));
    }

    // 生成人脸哈希
    const faceHash = generateFaceHash(face_image);

    // 检查是否已被使用
    const { data: existingKyc } = await client
      .from('kyc_records')
      .select('id')
      .eq('face_hash', faceHash)
      .eq('status', 'approved')
      .maybeSingle();

    if (existingKyc) {
      return res.status(400).json(errorResponse('该人脸已被其他账号认证'));
    }

    // 调用视觉模型进行活体检测（模拟）
    const livenessScore = 0.95; // 实际应调用 doubao-seed-1-6-vision-250815

    // 创建KYC记录
    const kycId = generateId();
    const { error: kycError } = await client
      .from('kyc_records')
      .insert({
        id: kycId,
        user_id: session.user_id,
        face_hash: faceHash,
        liveness_score: livenessScore.toString(),
        status: 'approved', // 简化流程，直接通过
      });

    if (kycError) throw kycError;

    // 更新用户KYC状态
    await client
      .from('users')
      .update({ 
        is_kyc_verified: true,
        updated_at: new Date().toISOString(),
      })
      .eq('id', session.user_id);

    // 发放空投奖励
    const { data: airdropConfig } = await client
      .from('system_config')
      .select('*')
      .eq('config_key', 'kyc_airdrop_amount')
      .maybeSingle();

    const airdropAmount = airdropConfig?.config_value || '10';

    // 增加用户余额
    const { data: asset } = await client
      .from('assets')
      .select('*')
      .eq('user_id', session.user_id)
      .eq('token_symbol', 'PLATFORM')
      .maybeSingle();

    if (asset) {
      const newBalance = parseFloat(asset.balance) + parseFloat(airdropAmount);
      await client
        .from('assets')
        .update({
          balance: newBalance.toString(),
          updated_at: new Date().toISOString(),
        })
        .eq('id', asset.id);

      // 记录空投
      await client.from('airdrop_records').insert({
        user_id: session.user_id,
        amount: airdropAmount,
        type: 'kyc_reward',
      });

      // 记录交易
      await client.from('transactions').insert({
        user_id: session.user_id,
        type: 'airdrop',
        amount: airdropAmount,
        token_symbol: 'PLATFORM',
        balance_before: asset.balance,
        balance_after: newBalance.toString(),
        status: 'completed',
        note: 'KYC认证奖励',
      });
    }

    res.json(successResponse({
      kyc: {
        id: kycId,
        status: 'approved',
        liveness_score: livenessScore,
      },
      airdrop_amount: airdropAmount,
    }, 'KYC认证成功'));
  } catch (error: any) {
    console.error('KYC submit error:', error);
    res.status(500).json(errorResponse(error.message || 'KYC认证失败'));
  }
});

/**
 * 获取KYC状态
 * GET /api/v1/kyc/status
 * Headers: Authorization: Bearer <token>
 */
router.get('/status', async (req: Request, res: Response) => {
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
      .select('user_id, users(is_kyc_verified)')
      .eq('token', token)
      .eq('is_active', true)
      .maybeSingle();

    if (!session) {
      return res.status(401).json(errorResponse('无效的 token'));
    }

    // 获取最新KYC记录
    const { data: kycRecord } = await client
      .from('kyc_records')
      .select('*')
      .eq('user_id', session.user_id)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    res.json(successResponse({
      is_verified: (session.users as any)?.is_kyc_verified || false,
      latest_record: kycRecord,
    }));
  } catch (error: any) {
    console.error('Get KYC status error:', error);
    res.status(500).json(errorResponse(error.message || '获取KYC状态失败'));
  }
});

export default router;
