import express from 'express';
import type { Request, Response } from 'express';
import crypto from 'crypto';
import { getSupabaseClient } from '../storage/database/supabase-client';
import { successResponse, errorResponse } from '../utils';

const router = express.Router();

/**
 * 获取KYC状态
 * GET /api/v1/kyc/status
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
      .select('user_id')
      .eq('token', token)
      .eq('is_active', true)
      .maybeSingle();

    if (!session) {
      return res.status(401).json(errorResponse('无效的 token'));
    }

    // 查询KYC记录
    const { data: kycRecord } = await client
      .from('kyc_records')
      .select('*')
      .eq('user_id', session.user_id)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (!kycRecord) {
      return res.json(successResponse({ status: 'none' }));
    }

    res.json(successResponse({
      status: kycRecord.status,
      reject_reason: kycRecord.reject_reason,
      submitted_at: kycRecord.created_at,
    }));
  } catch (error: any) {
    console.error('Get KYC status error:', error);
    res.status(500).json(errorResponse(error.message || '获取KYC状态失败'));
  }
});

/**
 * 提交KYC认证
 * POST /api/v1/kyc/submit
 */
router.post('/submit', async (req: Request, res: Response) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json(errorResponse('未授权访问'));
    }

    const token = authHeader.substring(7);
    const { face_image, liveness_actions } = req.body;
    const client = getSupabaseClient();

    if (!face_image) {
      return res.status(400).json(errorResponse('请提供人脸照片'));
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

    // 检查是否已有通过或待审核的KYC
    const { data: existingKYC } = await client
      .from('kyc_records')
      .select('*')
      .eq('user_id', session.user_id)
      .in('status', ['pending', 'approved'])
      .maybeSingle();

    if (existingKYC) {
      if (existingKYC.status === 'approved') {
        return res.status(400).json(errorResponse('您已完成KYC认证'));
      } else {
        return res.status(400).json(errorResponse('您有待审核的KYC申请，请耐心等待'));
      }
    }

    // 检查系统配置：一个账号可以绑定几个KYC
    const { data: configData } = await client
      .from('system_config')
      .select('config_value')
      .eq('config_key', 'kyc_accounts_per_face')
      .maybeSingle();
    
    const maxAccountsPerFace = configData ? parseInt(configData.config_value) || 1 : 1;

    // 计算人脸hash（简单方案：用图片base64的hash）
    const faceHash = crypto
      .createHash('sha256')
      .update(face_image.substring(0, 1000)) // 取前1000字符计算hash
      .digest('hex')
      .substring(0, 32);

    // 检查此人脸是否已被其他账号使用超过限制
    if (maxAccountsPerFace > 0) {
      const { data: sameFaceKYCs } = await client
        .from('kyc_records')
        .select('user_id')
        .eq('face_hash', faceHash)
        .eq('status', 'approved');

      const usedCount = sameFaceKYCs?.length || 0;
      
      // 检查当前用户是否已在其中
      const currentUserInList = sameFaceKYCs?.some(k => k.user_id === session.user_id);
      
      if (!currentUserInList && usedCount >= maxAccountsPerFace) {
        return res.status(400).json(errorResponse('此人脸已被其他账号认证，如有疑问请联系客服'));
      }
    }

    // 创建KYC记录
    const kycId = `kyc_${Date.now()}_${Math.random().toString(36).substring(7)}`;
    
    const { error: insertError } = await client
      .from('kyc_records')
      .insert({
        id: kycId,
        user_id: session.user_id,
        face_hash: faceHash,
        face_image: face_image, // 存储完整图片用于人工审核
        liveness_actions: liveness_actions,
        status: 'pending',
      });

    if (insertError) {
      console.error('Insert KYC error:', insertError);
      return res.status(500).json(errorResponse('提交失败，请重试'));
    }

    res.json(successResponse({
      kyc_id: kycId,
      status: 'pending',
      message: '提交成功，请等待审核',
    }));
  } catch (error: any) {
    console.error('Submit KYC error:', error);
    res.status(500).json(errorResponse(error.message || '提交失败'));
  }
});

/**
 * 取消KYC申请
 * POST /api/v1/kyc/cancel
 */
router.post('/cancel', async (req: Request, res: Response) => {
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

    // 取消待审核的KYC
    await client
      .from('kyc_records')
      .update({ status: 'cancelled', updated_at: new Date().toISOString() })
      .eq('user_id', session.user_id)
      .eq('status', 'pending');

    res.json(successResponse(null, '已取消'));
  } catch (error: any) {
    console.error('Cancel KYC error:', error);
    res.status(500).json(errorResponse(error.message || '取消失败'));
  }
});

export default router;
