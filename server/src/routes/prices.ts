import { Router } from 'express';
import type { Request, Response } from 'express';
import { getSupabaseClient } from '../storage/database/supabase-client';
import { successResponse, errorResponse } from '../utils';

const router = Router();

/**
 * 获取代币价格列表
 * GET /api/v1/prices
 */
router.get('/', async (req: Request, res: Response) => {
  try {
    const client = getSupabaseClient();
    const { data: prices, error } = await client
      .from('token_prices')
      .select('*')
      .order('token_symbol', { ascending: true });

    if (error) throw error;

    // 获取交易对配置（包含 is_viewable）
    const { data: pairs } = await client
      .from('trading_pairs')
      .select('base_currency, is_viewable, is_trading_enabled')
      .eq('is_active', true);

    // 构建代币配置映射
    const pairConfigMap = new Map(
      (pairs || []).map((p: Record<string, unknown>) => [
        p.base_currency as string,
        { isViewable: p.is_viewable ?? true, isTradingEnabled: p.is_trading_enabled ?? true }
      ])
    );

    // 添加 isViewable 和 isTradingEnabled 字段
    const pricesWithConfig = (prices || []).map((item: Record<string, unknown>) => {
      const config = pairConfigMap.get(item.token_symbol as string) || { isViewable: true, isTradingEnabled: true };
      return {
        ...item,
        isViewable: config.isViewable,
        isTradingEnabled: config.isTradingEnabled,
      };
    });

    res.json(successResponse({ prices: pricesWithConfig }));
  } catch (error: any) {
    console.error('Get prices error:', error);
    res.status(500).json(errorResponse(error.message || '获取价格失败'));
  }
});

/**
 * 获取单个代币价格
 * GET /api/v1/prices/:symbol
 */
router.get('/:symbol', async (req: Request, res: Response) => {
  try {
    const symbol = Array.isArray(req.params.symbol) ? req.params.symbol[0] : req.params.symbol;
    const client = getSupabaseClient();

    const { data: price, error } = await client
      .from('token_prices')
      .select('*')
      .eq('token_symbol', symbol.toUpperCase())
      .maybeSingle();

    if (error) throw error;

    if (!price) {
      return res.status(404).json(errorResponse('代币不存在'));
    }

    res.json(successResponse({ price }));
  } catch (error: any) {
    console.error('Get price error:', error);
    res.status(500).json(errorResponse(error.message || '获取价格失败'));
  }
});

/**
 * 获取K线数据（模拟）
 * GET /api/v1/prices/:symbol/kline
 * Query: interval, limit
 */
router.get('/:symbol/kline', async (req: Request, res: Response) => {
  try {
    const symbol = Array.isArray(req.params.symbol) ? req.params.symbol[0] : req.params.symbol;
    const { interval = '1h', limit = 100 } = req.query;
    const client = getSupabaseClient();

    // 获取当前价格
    const { data: priceData } = await client
      .from('token_prices')
      .select('price_usd')
      .eq('token_symbol', symbol.toUpperCase())
      .maybeSingle();

    const basePrice = parseFloat(priceData?.price_usd || '100');

    // 生成模拟K线数据
    const klineData = [];
    let currentPrice = basePrice * 0.9;
    const now = Date.now();
    const intervalMs: Record<string, number> = {
      '1m': 60000,
      '5m': 300000,
      '15m': 900000,
      '1h': 3600000,
      '4h': 14400000,
      '1d': 86400000,
    };
    const ms = intervalMs[interval as string] || 3600000;

    for (let i = 0; i < Number(limit); i++) {
      const open = currentPrice;
      const change = (Math.random() - 0.48) * currentPrice * 0.02;
      const close = currentPrice + change;
      const high = Math.max(open, close) * (1 + Math.random() * 0.01);
      const low = Math.min(open, close) * (1 - Math.random() * 0.01);
      const volume = Math.random() * 1000000;

      klineData.push({
        time: now - (Number(limit) - i) * ms,
        open: open.toFixed(8),
        high: high.toFixed(8),
        low: low.toFixed(8),
        close: close.toFixed(8),
        volume: volume.toFixed(2),
      });

      currentPrice = close;
    }

    res.json(successResponse({ kline: klineData }));
  } catch (error: any) {
    console.error('Get kline error:', error);
    res.status(500).json(errorResponse(error.message || '获取K线数据失败'));
  }
});

export default router;
