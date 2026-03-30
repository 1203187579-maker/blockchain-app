import express from 'express';
import type { Request, Response } from 'express';
import multer from 'multer';
import { getSupabaseClient } from '../storage/database/supabase-client';
import { successResponse, errorResponse } from '../utils';

const router = express.Router();

// 配置multer
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 50 * 1024 * 1024 } // 50MB
});

/**
 * 上传文件
 * POST /api/v1/upload
 * Body: FormData with file
 */
router.post('/', upload.single('file'), async (req: Request, res: Response) => {
  try {
    if (!req.file) {
      return res.status(400).json(errorResponse('未找到上传文件'));
    }

    const { buffer, originalname, mimetype } = req.file;
    
    // 生成唯一文件名
    const ext = originalname.split('.').pop() || 'jpg';
    const fileName = `payment_proofs/${Date.now()}_${Math.random().toString(36).substring(7)}.${ext}`;
    
    // 上传到Supabase Storage
    const client = getSupabaseClient();
    const { data, error } = await client
      .storage
      .from('uploads')
      .upload(fileName, buffer, {
        contentType: mimetype,
        upsert: false
      });

    if (error) {
      console.error('Upload to storage error:', error);
      // 如果storage不存在，返回临时的公网URL（使用base64）
      const base64 = buffer.toString('base64');
      const dataUrl = `data:${mimetype};base64,${base64}`;
      return res.json({
        success: true,
        url: dataUrl,
        message: '文件已处理（临时存储）'
      });
    }

    // 获取公开URL
    const { data: urlData } = client
      .storage
      .from('uploads')
      .getPublicUrl(fileName);

    res.json({
      success: true,
      url: urlData.publicUrl,
      path: data.path
    });
  } catch (error: any) {
    console.error('Upload error:', error);
    res.status(500).json(errorResponse(error.message || '上传失败'));
  }
});

export default router;
