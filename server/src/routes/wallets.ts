import { Router } from 'express';
import type { Request, Response } from 'express';
import { getSupabaseClient } from '../storage/database/supabase-client';
import { 
  generateId, 
  generateWalletAddress, 
  generateMnemonic, 
  encryptMnemonic,
  successResponse, 
  errorResponse 
} from '../utils';

const router = Router();

/**
 * 创建钱包
 * POST /api/v1/wallets/create
 * Headers: Authorization: Bearer <token>
 * Body: { password }
 */
router.post('/create', async (req: Request, res: Response) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json(errorResponse('未授权访问'));
    }

    const token = authHeader.substring(7);
    const { password } = req.body;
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

    // 生成钱包信息
    const mnemonic = generateMnemonic();
    const address = generateWalletAddress();
    const encryptedMnemonic = encryptMnemonic(mnemonic, password);

    // 创建钱包
    const walletId = generateId();
    const { error: walletError } = await client
      .from('wallets')
      .insert({
        id: walletId,
        user_id: session.user_id,
        wallet_type: 'created',
        address,
        encrypted_mnemonic: encryptedMnemonic,
        is_primary: true,
      });

    if (walletError) throw walletError;

    // 初始化默认资产
    const defaultAssets = [
      { token_symbol: 'BTC', balance: '0' },
      { token_symbol: 'ETH', balance: '0' },
      { token_symbol: 'USDT', balance: '0' },
      { token_symbol: 'PLATFORM', balance: '0' },
    ];

    for (const asset of defaultAssets) {
      await client.from('assets').insert({
        id: generateId(),
        user_id: session.user_id,
        wallet_id: walletId,
        token_symbol: asset.token_symbol,
        balance: asset.balance,
      });
    }

    res.json(successResponse({
      wallet: {
        id: walletId,
        address,
        mnemonic, // 仅创建时返回一次
      },
    }, '钱包创建成功'));
  } catch (error: any) {
    console.error('Create wallet error:', error);
    res.status(500).json(errorResponse(error.message || '钱包创建失败'));
  }
});

/**
 * 导入钱包
 * POST /api/v1/wallets/import
 * Headers: Authorization: Bearer <token>
 * Body: { mnemonic?, private_key?, keystore?, password }
 */
router.post('/import', async (req: Request, res: Response) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json(errorResponse('未授权访问'));
    }

    const token = authHeader.substring(7);
    const { mnemonic, private_key, keystore, password } = req.body;
    const client = getSupabaseClient();

    if (!mnemonic && !private_key && !keystore) {
      return res.status(400).json(errorResponse('请提供助记词、私钥或Keystore'));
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

    // 生成钱包地址
    const address = generateWalletAddress();
    const encryptedMnemonic = mnemonic ? encryptMnemonic(mnemonic, password) : null;

    // 创建钱包
    const walletId = generateId();
    const { error: walletError } = await client
      .from('wallets')
      .insert({
        id: walletId,
        user_id: session.user_id,
        wallet_type: 'imported',
        address,
        encrypted_mnemonic: encryptedMnemonic,
        encrypted_private_key: private_key ? encryptMnemonic(private_key, password) : null,
        is_primary: true,
      });

    if (walletError) throw walletError;

    // 初始化默认资产
    const defaultAssets = [
      { token_symbol: 'BTC', balance: '0' },
      { token_symbol: 'ETH', balance: '0' },
      { token_symbol: 'USDT', balance: '0' },
      { token_symbol: 'PLATFORM', balance: '0' },
    ];

    for (const asset of defaultAssets) {
      await client.from('assets').insert({
        id: generateId(),
        user_id: session.user_id,
        wallet_id: walletId,
        token_symbol: asset.token_symbol,
        balance: asset.balance,
      });
    }

    res.json(successResponse({
      wallet: {
        id: walletId,
        address,
      },
    }, '钱包导入成功'));
  } catch (error: any) {
    console.error('Import wallet error:', error);
    res.status(500).json(errorResponse(error.message || '钱包导入失败'));
  }
});

/**
 * 获取用户钱包列表
 * GET /api/v1/wallets
 * Headers: Authorization: Bearer <token>
 */
router.get('/', async (req: Request, res: Response) => {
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

    // 获取钱包列表
    const { data: wallets, error } = await client
      .from('wallets')
      .select('*')
      .eq('user_id', session.user_id)
      .order('created_at', { ascending: false });

    if (error) throw error;

    res.json(successResponse({ wallets }));
  } catch (error: any) {
    console.error('Get wallets error:', error);
    res.status(500).json(errorResponse(error.message || '获取钱包列表失败'));
  }
});

/**
 * 获取钱包详情
 * GET /api/v1/wallets/:id
 * Headers: Authorization: Bearer <token>
 */
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json(errorResponse('未授权访问'));
    }

    const token = authHeader.substring(7);
    const { id } = req.params;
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

    // 获取钱包
    const { data: wallet, error } = await client
      .from('wallets')
      .select('*')
      .eq('id', id)
      .eq('user_id', session.user_id)
      .maybeSingle();

    if (error) throw error;
    if (!wallet) {
      return res.status(404).json(errorResponse('钱包不存在'));
    }

    res.json(successResponse({ wallet }));
  } catch (error: any) {
    console.error('Get wallet error:', error);
    res.status(500).json(errorResponse(error.message || '获取钱包详情失败'));
  }
});

export default router;
