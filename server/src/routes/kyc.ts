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

    // 检查系统配置：一个人脸可以绑定几个账号
    const { data: configData } = await client
      .from('system_config')
      .select('config_value')
      .eq('config_key', 'kyc_max_accounts')
      .maybeSingle();
    
    // 默认一个人脸只能认证1个账号，配置为0表示不限制
    const maxAccountsPerFace = configData ? parseInt(configData.config_value) || 1 : 1;

    // 计算人脸hash（使用完整图片数据计算更准确的hash）
    // 提取base64数据（去掉data:image/xxx;base64,前缀）
    const base64Data = face_image.includes(',') 
      ? face_image.split(',')[1] 
      : face_image;
    
    const faceHash = crypto
      .createHash('sha256')
      .update(base64Data)
      .digest('hex');

    // 检查此人脸是否已被其他账号使用超过限制
    if (maxAccountsPerFace > 0) {
      const { data: sameFaceKYCs } = await client
        .from('kyc_records')
        .select('user_id, status')
        .eq('face_hash', faceHash);

      // 只统计已通过认证的
      const approvedCount = sameFaceKYCs?.filter(k => k.status === 'approved').length || 0;
      
      // 检查当前用户是否已在其中
      const currentUserApproved = sameFaceKYCs?.some(
        k => k.user_id === session.user_id && k.status === 'approved'
      );
      
      // 如果当前用户不在已认证列表中，且已达上限，则拒绝
      if (!currentUserApproved && approvedCount >= maxAccountsPerFace) {
        return res.status(400).json(errorResponse(
          `此人脸已绑定${approvedCount}个账号，达到上限。每人脸最多可认证${maxAccountsPerFace}个账号`
        ));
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
