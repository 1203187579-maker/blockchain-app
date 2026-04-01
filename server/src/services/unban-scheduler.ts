/**
 * 自动解封定时任务服务
 * 处理：到期自动解封用户
 */

import { getSupabaseClient } from '../storage/database/supabase-client';

let schedulerInterval: NodeJS.Timeout | null = null;

/**
 * 启动自动解封定时任务
 * 每小时检查一次到期的封禁
 */
export function startUnbanScheduler() {
  if (schedulerInterval) {
    console.log('[UnbanScheduler] 已在运行中');
    return;
  }

  console.log('[UnbanScheduler] Starting...');

  // 立即执行一次
  processExpiredBans();

  // 每小时执行一次
  schedulerInterval = setInterval(() => {
    processExpiredBans();
  }, 60 * 60 * 1000); // 1小时

  console.log('[UnbanScheduler] Started');
}

/**
 * 停止定时任务
 */
export function stopUnbanScheduler() {
  if (schedulerInterval) {
    clearInterval(schedulerInterval);
    schedulerInterval = null;
    console.log('[UnbanScheduler] Stopped');
  }
}

/**
 * 处理到期的封禁
 */
async function processExpiredBans() {
  try {
    console.log('[UnbanScheduler] Running tasks...');
    
    const client = getSupabaseClient();
    const now = new Date().toISOString();

    // 查找所有已到期但仍被封禁的用户
    const { data: expiredUsers, error: findError } = await client
      .from('users')
      .select('id, nickname, banned_until')
      .eq('is_banned', true)
      .not('banned_until', 'is', null)
      .lte('banned_until', now);

    if (findError) {
      console.error('[UnbanScheduler] Find expired users error:', findError);
      return;
    }

    if (!expiredUsers || expiredUsers.length === 0) {
      console.log('[UnbanScheduler] No expired bans found');
      return;
    }

    console.log(`[UnbanScheduler] Found ${expiredUsers.length} users to unban`);

    // 批量解封
    const userIds = expiredUsers.map((u: any) => u.id);
    
    const { error: updateError } = await client
      .from('users')
      .update({ 
        is_banned: false, 
        banned_until: null, 
        ban_reason: null,
        updated_at: now 
      })
      .in('id', userIds);

    if (updateError) {
      console.error('[UnbanScheduler] Update error:', updateError);
      return;
    }

    console.log(`[UnbanScheduler] Successfully unbanned ${userIds.length} users`);
    expiredUsers.forEach((u: any) => {
      console.log(`[UnbanScheduler] - Unbanned: ${u.nickname || u.id}`);
    });

  } catch (error) {
    console.error('[UnbanScheduler] Error:', error);
  }
}
