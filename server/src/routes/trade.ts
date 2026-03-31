import { Router } from 'express';
import type { Request, Response } from 'express';
import { getSupabaseClient } from '../storage/database/supabase-client';
import { successResponse, errorResponse, generateId } from '../utils';

const router = Router();

/**
 * 验证用户并返回用户ID
 */
async function verifyUser(authHeader: string | undefined): Promise<string | null> {
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }

  const token = authHeader.substring(7);
  const client = getSupabaseClient();

  const { data: session } = await client
    .from('user_sessions')
    .select('user_id')
    .eq('token', token)
    .eq('is_active', true)
    .maybeSingle();

  return session?.user_id || null;
}

/**
 * 获取交易对信息
 */
async function getTradingPair(client: any, baseCurrency: string, quoteCurrency: string) {
  const pairSymbol = `${baseCurrency}${quoteCurrency}`;
  const { data, error } = await client
    .from('trading_pairs')
    .select('*')
    .eq('pair_symbol', pairSymbol)
    .eq('is_active', true)
    .maybeSingle();

  if (error || !data) {
    // 尝试反向交易对
    const reverseSymbol = `${quoteCurrency}${baseCurrency}`;
    const { data: reverseData } = await client
      .from('trading_pairs')
      .select('*')
      .eq('pair_symbol', reverseSymbol)
      .eq('is_active', true)
      .maybeSingle();

    return reverseData ? { ...reverseData, isReverse: true } : null;
  }

  return { ...data, isReverse: false };
}

/**
 * 获取用户资产余额
 */
async function getAssetBalance(client: any, userId: string, symbol: string): Promise<number> {
  const { data } = await client
    .from('assets')
    .select('balance')
    .eq('user_id', userId)
    .eq('token_symbol', symbol)
    .maybeSingle();

  return data ? parseFloat(data.balance) : 0;
}

/**
 * 更新或创建资产余额
 */
async function updateAssetBalance(
  client: any,
  userId: string,
  symbol: string,
  amount: number,
  operation: 'add' | 'subtract'
): Promise<boolean> {
  const currentBalance = await getAssetBalance(client, userId, symbol);
  let newBalance: number;

  if (operation === 'add') {
    newBalance = currentBalance + amount;
  } else {
    newBalance = currentBalance - amount;
    if (newBalance < 0) {
      return false; // 余额不足
    }
  }

  // 检查资产是否存在
  const { data: existingAsset } = await client
    .from('assets')
    .select('id')
    .eq('user_id', userId)
    .eq('token_symbol', symbol)
    .maybeSingle();

  if (existingAsset) {
    // 更新现有资产
    const { error } = await client
      .from('assets')
      .update({
        balance: newBalance.toFixed(8),
        updated_at: new Date().toISOString(),
      })
      .eq('id', existingAsset.id);

    return !error;
  } else {
    // 创建新资产
    const { error } = await client
      .from('assets')
      .insert({
        id: generateId(),
        user_id: userId,
        token_symbol: symbol,
        balance: newBalance.toFixed(8),
      });

    return !error;
  }
}

/**
 * 获取当前价格
 */
async function getCurrentPrice(client: any, symbol: string): Promise<number | null> {
  const { data } = await client
    .from('token_prices')
    .select('price_usd')
    .eq('token_symbol', symbol)
    .maybeSingle();

  return data ? parseFloat(data.price_usd) : null;
}

/**
 * 记录交易历史
 */
async function recordTransaction(
  client: any,
  userId: string,
  type: 'buy' | 'sell',
  baseCurrency: string,
  quoteCurrency: string,
  amount: number,
  price: number,
  totalValue: number
): Promise<void> {
  await client.from('trade_history').insert({
    id: generateId(),
    user_id: userId,
    trade_type: type,
    base_currency: baseCurrency,
    quote_currency: quoteCurrency,
    amount: amount.toFixed(8),
    price: price.toFixed(8),
    total_value: totalValue.toFixed(8),
    status: 'completed',
  });
}

/**
 * 买入交易
 * POST /api/v1/trade/buy
 * Body: { symbol: 'BTC', amount: 0.1 } 表示用USDT买入0.1个BTC
 */
router.post('/buy', async (req: Request, res: Response) => {
  try {
    const userId = await verifyUser(req.headers.authorization);
    if (!userId) {
      return res.status(401).json(errorResponse('未授权访问'));
    }

    const { symbol, amount } = req.body;

    if (!symbol || !amount || parseFloat(amount) <= 0) {
      return res.status(400).json(errorResponse('参数错误'));
    }

    const tradeAmount = parseFloat(amount);
    const client = getSupabaseClient();

    // 获取交易对信息
    const tradingPair = await getTradingPair(client, symbol, 'USDT');
    if (!tradingPair) {
      return res.status(400).json(errorResponse('交易对不存在'));
    }

    if (!tradingPair.is_trading_enabled) {
      return res.status(400).json(errorResponse('该交易对暂未开放交易'));
    }

    // 获取当前价格
    const price = await getCurrentPrice(client, symbol);
    if (!price) {
      return res.status(400).json(errorResponse('无法获取价格'));
    }

    // 计算需要的USDT数量
    const requiredUsdt = tradeAmount * price;

    // 检查USDT余额
    const usdtBalance = await getAssetBalance(client, userId, 'USDT');
    if (usdtBalance < requiredUsdt) {
      return res.status(400).json(errorResponse(`USDT余额不足，需要 ${requiredUsdt.toFixed(2)} USDT`));
    }

    // 执行交易
    const success = await updateAssetBalance(client, userId, 'USDT', requiredUsdt, 'subtract');
    if (!success) {
      return res.status(400).json(errorResponse('扣款失败'));
    }

    await updateAssetBalance(client, userId, symbol, tradeAmount, 'add');

    // 记录交易历史
    await recordTransaction(client, userId, 'buy', symbol, 'USDT', tradeAmount, price, requiredUsdt);

    res.json({
      success: true,
      data: {
        type: 'buy',
        symbol,
        amount: tradeAmount,
        price,
        totalUsdt: requiredUsdt,
        message: `成功买入 ${tradeAmount} ${symbol}`,
      },
    });
  } catch (error) {
    console.error('买入交易失败:', error);
    res.status(500).json(errorResponse('交易失败'));
  }
});

/**
 * 卖出交易
 * POST /api/v1/trade/sell
 * Body: { symbol: 'BTC', amount: 0.1 } 表示卖出0.1个BTC获得USDT
 */
router.post('/sell', async (req: Request, res: Response) => {
  try {
    const userId = await verifyUser(req.headers.authorization);
    if (!userId) {
      return res.status(401).json(errorResponse('未授权访问'));
    }

    const { symbol, amount } = req.body;

    if (!symbol || !amount || parseFloat(amount) <= 0) {
      return res.status(400).json(errorResponse('参数错误'));
    }

    const tradeAmount = parseFloat(amount);
    const client = getSupabaseClient();

    // 获取交易对信息
    const tradingPair = await getTradingPair(client, symbol, 'USDT');
    if (!tradingPair) {
      return res.status(400).json(errorResponse('交易对不存在'));
    }

    if (!tradingPair.is_trading_enabled) {
      return res.status(400).json(errorResponse('该交易对暂未开放交易'));
    }

    // 获取当前价格
    const price = await getCurrentPrice(client, symbol);
    if (!price) {
      return res.status(400).json(errorResponse('无法获取价格'));
    }

    // 检查币种余额
    const symbolBalance = await getAssetBalance(client, userId, symbol);
    if (symbolBalance < tradeAmount) {
      return res.status(400).json(errorResponse(`${symbol}余额不足`));
    }

    // 计算获得的USDT数量
    const receivedUsdt = tradeAmount * price;

    // 执行交易
    const success = await updateAssetBalance(client, userId, symbol, tradeAmount, 'subtract');
    if (!success) {
      return res.status(400).json(errorResponse('扣款失败'));
    }

    await updateAssetBalance(client, userId, 'USDT', receivedUsdt, 'add');

    // 记录交易历史
    await recordTransaction(client, userId, 'sell', symbol, 'USDT', tradeAmount, price, receivedUsdt);

    res.json({
      success: true,
      data: {
        type: 'sell',
        symbol,
        amount: tradeAmount,
        price,
        receivedUsdt,
        message: `成功卖出 ${tradeAmount} ${symbol}，获得 ${receivedUsdt.toFixed(2)} USDT`,
      },
    });
  } catch (error) {
    console.error('卖出交易失败:', error);
    res.status(500).json(errorResponse('交易失败'));
  }
});

/**
 * 获取交易历史
 * GET /api/v1/trade/history
 */
router.get('/history', async (req: Request, res: Response) => {
  try {
    const userId = await verifyUser(req.headers.authorization);
    if (!userId) {
      return res.status(401).json(errorResponse('未授权访问'));
    }

    const client = getSupabaseClient();
    const { limit = '20', offset = '0' } = req.query;

    const { data, error } = await client
      .from('trade_history')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .range(parseInt(offset as string), parseInt(offset as string) + parseInt(limit as string) - 1);

    if (error) throw error;

    res.json({ success: true, data: data || [] });
  } catch (error) {
    console.error('获取交易历史失败:', error);
    res.status(500).json(errorResponse('获取失败'));
  }
});

/**
 * 获取交易对配置（前端用）
 * GET /api/v1/trade/pairs
 */
router.get('/pairs', async (req: Request, res: Response) => {
  try {
    const client = getSupabaseClient();

    const { data, error } = await client
      .from('trading_pairs')
      .select('id, base_currency, quote_currency, pair_symbol, is_trading_enabled, min_trade_amount')
      .eq('is_active', true)
      .order('display_order');

    if (error) throw error;

    res.json({ success: true, data: data || [] });
  } catch (error) {
    console.error('获取交易对失败:', error);
    res.status(500).json(errorResponse('获取失败'));
  }
});

/**
 * 获取单个币种交易配置
 * GET /api/v1/trade/config/:symbol
 */
router.get('/config/:symbol', async (req: Request, res: Response) => {
  try {
    const symbol = String(req.params.symbol);
    const client = getSupabaseClient();

    // 查询该币种的交易对配置
    const { data, error } = await client
      .from('trading_pairs')
      .select('id, base_currency, quote_currency, pair_symbol, is_trading_enabled, min_trade_amount')
      .eq('base_currency', symbol.toUpperCase())
      .eq('quote_currency', 'USDT')
      .eq('is_active', true)
      .maybeSingle();

    if (error) throw error;

    res.json({
      success: true,
      data: data ? {
        ...data,
        isTradingEnabled: data.is_trading_enabled,
      } : {
        base_currency: symbol.toUpperCase(),
        quote_currency: 'USDT',
        isTradingEnabled: true, // 默认开启交易
        min_trade_amount: 0.0001,
      },
    });
  } catch (error) {
    console.error('获取交易配置失败:', error);
    res.status(500).json(errorResponse('获取失败'));
  }
});

/**
 * 获取用户交易余额
 * GET /api/v1/trade/balance
 */
router.get('/balance', async (req: Request, res: Response) => {
  try {
    const userId = await verifyUser(req.headers.authorization);
    if (!userId) {
      return res.status(401).json(errorResponse('未授权访问'));
    }

    const client = getSupabaseClient();

    // 获取用户所有资产
    const { data: assets, error } = await client
      .from('assets')
      .select('token_symbol, balance')
      .eq('user_id', userId);

    if (error) throw error;

    // 整理余额数据
    const coinBalances: Record<string, string> = {};
    let usdtBalance = '0';

    for (const asset of assets || []) {
      if (asset.token_symbol === 'USDT') {
        usdtBalance = asset.balance;
      } else {
        coinBalances[asset.token_symbol] = asset.balance;
      }
    }

    res.json({
      success: true,
      data: {
        usdtBalance,
        coinBalances,
      },
    });
  } catch (error) {
    console.error('获取余额失败:', error);
    res.status(500).json(errorResponse('获取失败'));
  }
});

/**
 * 统一交易接口（买入/卖出）
 * POST /api/v1/trade/execute
 * Body: { tradeType: 'buy'|'sell', baseCurrency: string, amount: number, price: number }
 */
router.post('/execute', async (req: Request, res: Response) => {
  try {
    const userId = await verifyUser(req.headers.authorization);
    if (!userId) {
      return res.status(401).json(errorResponse('未授权访问'));
    }

    const { tradeType, baseCurrency, amount, price } = req.body;

    if (!tradeType || !baseCurrency || !amount || amount <= 0) {
      return res.status(400).json(errorResponse('参数错误'));
    }

    const tradeAmount = parseFloat(amount);
    const tradePrice = parseFloat(price);
    const client = getSupabaseClient();

    // 获取交易对信息
    const tradingPair = await getTradingPair(client, baseCurrency, 'USDT');
    if (!tradingPair) {
      return res.status(400).json(errorResponse('交易对不存在'));
    }

    if (!tradingPair.is_trading_enabled) {
      return res.status(400).json(errorResponse('该交易对暂未开放交易'));
    }

    // 执行交易逻辑
    if (tradeType === 'buy') {
      // 买入
      const requiredUsdt = tradeAmount * tradePrice;
      const usdtBalance = await getAssetBalance(client, userId, 'USDT');
      
      if (usdtBalance < requiredUsdt) {
        return res.status(400).json(errorResponse(`USDT余额不足，需要 ${requiredUsdt.toFixed(2)} USDT`));
      }

      const success = await updateAssetBalance(client, userId, 'USDT', requiredUsdt, 'subtract');
      if (!success) {
        return res.status(400).json(errorResponse('扣款失败'));
      }

      await updateAssetBalance(client, userId, baseCurrency, tradeAmount, 'add');
      await recordTransaction(client, userId, 'buy', baseCurrency, 'USDT', tradeAmount, tradePrice, requiredUsdt);

      res.json({
        success: true,
        data: {
          type: 'buy',
          symbol: baseCurrency,
          amount: tradeAmount,
          price: tradePrice,
          totalUsdt: requiredUsdt,
          message: `成功买入 ${tradeAmount} ${baseCurrency}`,
        },
      });
    } else if (tradeType === 'sell') {
      // 卖出
      const symbolBalance = await getAssetBalance(client, userId, baseCurrency);
      
      if (symbolBalance < tradeAmount) {
        return res.status(400).json(errorResponse(`${baseCurrency}余额不足`));
      }

      const receivedUsdt = tradeAmount * tradePrice;
      const success = await updateAssetBalance(client, userId, baseCurrency, tradeAmount, 'subtract');
      
      if (!success) {
        return res.status(400).json(errorResponse('扣款失败'));
      }

      await updateAssetBalance(client, userId, 'USDT', receivedUsdt, 'add');
      await recordTransaction(client, userId, 'sell', baseCurrency, 'USDT', tradeAmount, tradePrice, receivedUsdt);

      res.json({
        success: true,
        data: {
          type: 'sell',
          symbol: baseCurrency,
          amount: tradeAmount,
          price: tradePrice,
          receivedUsdt,
          message: `成功卖出 ${tradeAmount} ${baseCurrency}，获得 ${receivedUsdt.toFixed(2)} USDT`,
        },
      });
    } else {
      return res.status(400).json(errorResponse('无效的交易类型'));
    }
  } catch (error) {
    console.error('交易失败:', error);
    res.status(500).json(errorResponse('交易失败'));
  }
});

export default router;
