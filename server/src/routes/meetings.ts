import { Router } from 'express';
import type { Request, Response } from 'express';
import { getSupabaseClient } from '../storage/database/supabase-client';
import { checkFeatureDisabled } from '../utils';

const router = Router();

// 辅助函数：从请求中获取用户ID
async function getUserId(req: Request): Promise<string | null> {
  const authHeader = req.headers.authorization;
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

// 辅助函数：获取用户信息
async function getUserWithFeatureCheck(req: Request, feature: 'plaza'): Promise<{ userId: string; user: any } | { error: { status: number; message: string } }> {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return { error: { status: 401, message: '未授权' } };
  }

  const token = authHeader.substring(7);
  const client = getSupabaseClient();

  const { data: session } = await client
    .from('user_sessions')
    .select('user_id, users(id, username, display_name, avatar_url, is_active, disabled_features)')
    .eq('token', token)
    .eq('is_active', true)
    .maybeSingle();

  if (!session) {
    return { error: { status: 401, message: '无效的 token' } };
  }

  const user = session.users as any;
  const featureCheck = checkFeatureDisabled(user, feature);
  if (featureCheck.disabled) {
    return { error: { status: 403, message: featureCheck.message! } };
  }

  return { userId: session.user_id, user };
}

// 生成房间ID
function generateRoomId(): string {
  return `room_${Date.now()}_${Math.random().toString(36).substring(2, 10)}`;
}

// 创建会议
router.post('/meetings', async (req: Request, res: Response) => {
  try {
    const authResult = await getUserWithFeatureCheck(req, 'plaza');
    if ('error' in authResult) {
      return res.status(authResult.error.status).json({ success: false, message: authResult.error.message });
    }

    const { userId } = authResult;
    const { groupId, title } = req.body;

    if (!groupId) {
      return res.status(400).json({ success: false, message: '群组ID不能为空' });
    }

    const client = getSupabaseClient();

    // 检查用户是否是群组成员
    const { data: member } = await client
      .from('plaza_group_members')
      .select('id')
      .eq('group_id', groupId)
      .eq('user_id', userId)
      .maybeSingle();

    if (!member) {
      return res.status(403).json({ success: false, message: '你不是该群组成员，无法发起会议' });
    }

    // 检查该群组是否已有活跃会议
    const { data: activeMeeting } = await client
      .from('meetings')
      .select('id')
      .eq('group_id', groupId)
      .eq('status', 'active')
      .maybeSingle();

    if (activeMeeting) {
      return res.status(400).json({ success: false, message: '该群组已有进行中的会议' });
    }

    // 创建会议
    const roomId = generateRoomId();
    const { data: meeting, error } = await client
      .from('meetings')
      .insert({
        group_id: groupId,
        host_user_id: userId,
        room_id: roomId,
        title: title || '语音会议',
        status: 'active',
      })
      .select()
      .single();

    if (error || !meeting) {
      console.error('Create meeting error:', error);
      return res.status(500).json({ success: false, message: '创建会议失败' });
    }

    // 自动添加主持人为参与者
    await client
      .from('meeting_participants')
      .insert({
        meeting_id: meeting.id,
        user_id: userId,
      });

    res.json({
      success: true,
      data: {
        meetingId: meeting.id,
        roomId: meeting.room_id,
        title: meeting.title,
        hostUserId: meeting.host_user_id,
        startedAt: meeting.started_at,
      },
    });
  } catch (error) {
    console.error('Create meeting error:', error);
    res.status(500).json({ success: false, message: '服务器错误' });
  }
});

// 获取会议信息
router.get('/meetings/:meetingId', async (req: Request, res: Response) => {
  try {
    const userId = await getUserId(req);
    if (!userId) {
      return res.status(401).json({ success: false, message: '未授权' });
    }

    const { meetingId } = req.params;
    const client = getSupabaseClient();

    const { data: meeting, error } = await client
      .from('meetings')
      .select(`
        *,
        host:users!host_user_id(id, username, display_name, avatar_url),
        participants:meeting_participants(
          id,
          joined_at,
          is_muted,
          user:users(id, username, display_name, avatar_url)
        )
      `)
      .eq('id', meetingId)
      .maybeSingle();

    if (error || !meeting) {
      return res.status(404).json({ success: false, message: '会议不存在' });
    }

    // 过滤已离开的参与者
    const activeParticipants = meeting.participants?.filter((p: any) => !p.left_at) || [];

    res.json({
      success: true,
      data: {
        ...meeting,
        participants: activeParticipants,
      },
    });
  } catch (error) {
    console.error('Get meeting error:', error);
    res.status(500).json({ success: false, message: '服务器错误' });
  }
});

// 通过房间ID获取会议
router.get('/meetings/room/:roomId', async (req: Request, res: Response) => {
  try {
    const userId = await getUserId(req);
    if (!userId) {
      return res.status(401).json({ success: false, message: '未授权' });
    }

    const { roomId } = req.params;
    const client = getSupabaseClient();

    const { data: meeting, error } = await client
      .from('meetings')
      .select(`
        *,
        host:users!host_user_id(id, username, display_name, avatar_url),
        group:plaza_groups(id, name)
      `)
      .eq('room_id', roomId)
      .eq('status', 'active')
      .maybeSingle();

    if (error || !meeting) {
      return res.status(404).json({ success: false, message: '会议不存在或已结束' });
    }

    res.json({
      success: true,
      data: meeting,
    });
  } catch (error) {
    console.error('Get meeting by room error:', error);
    res.status(500).json({ success: false, message: '服务器错误' });
  }
});

// 加入会议
router.post('/meetings/:meetingId/join', async (req: Request, res: Response) => {
  try {
    const userId = await getUserId(req);
    if (!userId) {
      return res.status(401).json({ success: false, message: '未授权' });
    }

    const { meetingId } = req.params;
    const client = getSupabaseClient();

    // 检查会议是否存在且在进行中
    const { data: meeting } = await client
      .from('meetings')
      .select('id, host_user_id, group_id, status')
      .eq('id', meetingId)
      .eq('status', 'active')
      .maybeSingle();

    if (!meeting) {
      return res.status(404).json({ success: false, message: '会议不存在或已结束' });
    }

    // 检查用户是否是群组成员
    const { data: member } = await client
      .from('plaza_group_members')
      .select('id')
      .eq('group_id', meeting.group_id)
      .eq('user_id', userId)
      .maybeSingle();

    if (!member) {
      return res.status(403).json({ success: false, message: '你不是该群组成员，无法加入会议' });
    }

    // 检查是否已在会议中
    const { data: existingParticipant } = await client
      .from('meeting_participants')
      .select('id, left_at')
      .eq('meeting_id', meetingId)
      .eq('user_id', userId)
      .maybeSingle();

    if (existingParticipant && !existingParticipant.left_at) {
      // 已在会议中，返回成功
      return res.json({
        success: true,
        data: { alreadyJoined: true },
      });
    }

    if (existingParticipant) {
      // 之前加入过但离开了，重新加入
      await client
        .from('meeting_participants')
        .update({ joined_at: new Date().toISOString(), left_at: null, is_muted: false })
        .eq('id', existingParticipant.id);
    } else {
      // 新参与者
      await client
        .from('meeting_participants')
        .insert({
          meeting_id: meetingId,
          user_id: userId,
        });
    }

    res.json({
      success: true,
      data: {
        isHost: userId === meeting.host_user_id,
      },
    });
  } catch (error) {
    console.error('Join meeting error:', error);
    res.status(500).json({ success: false, message: '服务器错误' });
  }
});

// 离开会议
router.post('/meetings/:meetingId/leave', async (req: Request, res: Response) => {
  try {
    const userId = await getUserId(req);
    if (!userId) {
      return res.status(401).json({ success: false, message: '未授权' });
    }

    const { meetingId } = req.params;
    const client = getSupabaseClient();

    await client
      .from('meeting_participants')
      .update({ left_at: new Date().toISOString() })
      .eq('meeting_id', meetingId)
      .eq('user_id', userId);

    // 如果是主持人离开，结束会议
    const { data: meeting } = await client
      .from('meetings')
      .select('id, host_user_id')
      .eq('id', meetingId)
      .eq('status', 'active')
      .maybeSingle();

    if (meeting && userId === meeting.host_user_id) {
      await client
        .from('meetings')
        .update({ status: 'ended', ended_at: new Date().toISOString() })
        .eq('id', meetingId);
    }

    res.json({
      success: true,
    });
  } catch (error) {
    console.error('Leave meeting error:', error);
    res.status(500).json({ success: false, message: '服务器错误' });
  }
});

// 获取群组的活跃会议
router.get('/groups/:groupId/meeting', async (req: Request, res: Response) => {
  try {
    const userId = await getUserId(req);
    if (!userId) {
      return res.status(401).json({ success: false, message: '未授权' });
    }

    const { groupId } = req.params;
    const client = getSupabaseClient();

    const { data: meeting, error } = await client
      .from('meetings')
      .select(`
        *,
        host:users!host_user_id(id, username, display_name, avatar_url)
      `)
      .eq('group_id', groupId)
      .eq('status', 'active')
      .maybeSingle();

    if (error || !meeting) {
      return res.json({
        success: true,
        data: null,
      });
    }

    // 获取参与者数量
    const { count } = await client
      .from('meeting_participants')
      .select('id', { count: 'exact', head: true })
      .eq('meeting_id', meeting.id)
      .is('left_at', null);

    res.json({
      success: true,
      data: {
        ...meeting,
        participantCount: count || 0,
      },
    });
  } catch (error) {
    console.error('Get group meeting error:', error);
    res.status(500).json({ success: false, message: '服务器错误' });
  }
});

// 切换静音状态
router.post('/meetings/:meetingId/mute', async (req: Request, res: Response) => {
  try {
    const userId = await getUserId(req);
    if (!userId) {
      return res.status(401).json({ success: false, message: '未授权' });
    }

    const { meetingId } = req.params;
    const { isMuted } = req.body;
    const client = getSupabaseClient();

    await client
      .from('meeting_participants')
      .update({ is_muted: isMuted })
      .eq('meeting_id', meetingId)
      .eq('user_id', userId);

    res.json({
      success: true,
    });
  } catch (error) {
    console.error('Mute meeting error:', error);
    res.status(500).json({ success: false, message: '服务器错误' });
  }
});

export default router;
