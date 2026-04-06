import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  View,
  TouchableOpacity,
  Text,
  StyleSheet,
  ScrollView,
  Alert,
  Platform,
  PermissionsAndroid,
  ActivityIndicator,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Screen } from '@/components/Screen';
import { useTheme } from '@/hooks/useTheme';
import { useSafeRouter, useSafeSearchParams } from '@/hooks/useSafeRouter';
import { useAuth } from '@/contexts/AuthContext';
import { getBaseUrl } from '@/services/api';
import { Ionicons } from '@expo/vector-icons';
import {
  RTCPeerConnection,
  RTCSessionDescription,
  RTCIceCandidate,
  mediaDevices,
  MediaStream,
  Audio,
} from 'react-native-webrtc';

interface Participant {
  userId: string;
  username: string;
  avatar?: string;
  isMuted: boolean;
  joinedAt: string;
}

interface MeetingInfo {
  id: string;
  roomId: string;
  title: string;
  hostUserId: string;
  status: string;
  startedAt: string;
  host?: {
    id: string;
    username: string;
    display_name?: string;
    avatar_url?: string;
  };
  group?: {
    id: string;
    name: string;
  };
}

export default function MeetingRoomScreen() {
  const { theme } = useTheme();
  const router = useSafeRouter();
  const params = useSafeSearchParams<{ meetingId?: string; roomId?: string; groupId?: string; groupName?: string }>();
  const { user } = useAuth();

  const [meeting, setMeeting] = useState<MeetingInfo | null>(null);
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [isMuted, setIsMuted] = useState(false);
  const [isSpeakerOn, setIsSpeakerOn] = useState(true);
  const [loading, setLoading] = useState(true);
  const [joining, setJoining] = useState(true);
  const [localStream, setLocalStream] = useState<any>(null);
  const [wsConnected, setWsConnected] = useState(false);

  // 获取路由参数
  const meetingId = params?.meetingId || '';
  const roomId = params?.roomId || '';
  const groupName = params?.groupName || '语音会议';

  // WebSocket连接
  const wsRef = useRef<WebSocket | null>(null);
  const peerConnections = useRef<Map<string, RTCPeerConnection>>(new Map());

  // 请求麦克风权限
  const requestAudioPermission = async () => {
    if (Platform.OS === 'android') {
      try {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.RECORD_AUDIO,
          {
            title: '麦克风权限',
            message: '需要麦克风权限才能进行语音通话',
            buttonNeutral: '稍后询问',
            buttonNegative: '取消',
            buttonPositive: '确定',
          }
        );
        return granted === PermissionsAndroid.RESULTS.GRANTED;
      } catch (err) {
        console.warn(err);
        return false;
      }
    }
    return true;
  };

  // 初始化本地音频流
  const initLocalStream = async () => {
    try {
      const hasPermission = await requestAudioPermission();
      if (!hasPermission) {
        Alert.alert('权限不足', '需要麦克风权限才能进行语音通话');
        return false;
      }

      // 配置音频
      const configuration = {
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      };

      const stream = await mediaDevices.getUserMedia(configuration);
      setLocalStream(stream);
      return true;
    } catch (error) {
      console.error('Init local stream error:', error);
      Alert.alert('错误', '无法获取麦克风权限');
      return false;
    }
  };

  // 获取会议信息
  const fetchMeetingInfo = async () => {
    if (!meetingId) return;

    try {
      const token = await AsyncStorage.getItem('auth_token');
      const baseUrl = getBaseUrl();

      const response = await fetch(
        `${baseUrl}/api/v1/meetings/${meetingId}`,
        {
          headers: { 'Authorization': `Bearer ${token}` },
        }
      );

      const data = await response.json();
      if (data.success && data.data) {
        setMeeting(data.data);
        // 转换参与者数据
        const participantsList: Participant[] = (data.data.participants || []).map((p: any) => ({
          userId: p.user?.id || '',
          username: p.user?.display_name || p.user?.username || '未知用户',
          avatar: p.user?.avatar_url,
          isMuted: p.is_muted || false,
          joinedAt: p.joined_at,
        }));
        setParticipants(participantsList);
      }
    } catch (error) {
      console.error('Fetch meeting info error:', error);
    }
  };

  // 加入会议
  const joinMeeting = async () => {
    if (!meetingId) return;

    setJoining(true);
    try {
      const token = await AsyncStorage.getItem('auth_token');
      const baseUrl = getBaseUrl();

      const response = await fetch(
        `${baseUrl}/api/v1/meetings/${meetingId}/join`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();
      if (data.success) {
        // 初始化本地流并连接到WebSocket
        const streamReady = await initLocalStream();
        if (streamReady) {
          connectWebSocket();
        }
      } else {
        Alert.alert('加入失败', data.message || '无法加入会议');
        router.back();
      }
    } catch (error) {
      console.error('Join meeting error:', error);
      Alert.alert('错误', '加入会议失败');
      router.back();
    } finally {
      setJoining(false);
      setLoading(false);
    }
  };

  // 连接WebSocket
  const connectWebSocket = () => {
    const wsUrl = `ws://localhost:9092/ws/meeting`;
    
    try {
      const ws = new WebSocket(wsUrl);
      wsRef.current = ws;

      ws.onopen = () => {
        console.log('[Meeting] WebSocket connected');
        setWsConnected(true);
        
        // 加入房间
        ws.send(JSON.stringify({
          type: 'join',
          roomId: roomId,
          userId: user?.id,
          username: user?.display_name || user?.username || '用户',
        }));
      };

      ws.onmessage = async (event) => {
        try {
          const message = JSON.parse(event.data);
          handleWebSocketMessage(message);
        } catch (error) {
          console.error('Parse message error:', error);
        }
      };

      ws.onclose = () => {
        console.log('[Meeting] WebSocket disconnected');
        setWsConnected(false);
      };

      ws.onerror = (error) => {
        console.error('[Meeting] WebSocket error:', error);
      };
    } catch (error) {
      console.error('Connect WebSocket error:', error);
    }
  };

  // 处理WebSocket消息
  const handleWebSocketMessage = async (message: any) => {
    const { type, userId, username, participantCount, participants: existingParticipants, sdp, candidate, fromUserId } = message;

    switch (type) {
      case 'joined':
        // 加入成功
        console.log('[Meeting] Joined room, participants:', existingParticipants);
        break;

      case 'user-joined':
        // 新用户加入
        setParticipants(prev => {
          if (prev.some(p => p.userId === userId)) return prev;
          return [...prev, {
            userId,
            username,
            isMuted: true,
            joinedAt: new Date().toISOString(),
          }];
        });
        // 创建PeerConnection
        await createPeerConnection(userId, true);
        break;

      case 'user-left':
        // 用户离开
        setParticipants(prev => prev.filter(p => p.userId !== userId));
        // 关闭PeerConnection
        const pc = peerConnections.current.get(userId);
        if (pc) {
          pc.close();
          peerConnections.current.delete(userId);
        }
        break;

      case 'offer':
        // 收到offer
        await handleOffer(fromUserId, sdp);
        break;

      case 'answer':
        // 收到answer
        await handleAnswer(fromUserId, sdp);
        break;

      case 'ice-candidate':
        // 收到ICE候选
        await handleIceCandidate(fromUserId, candidate);
        break;

      case 'mute':
      case 'unmute':
        // 用户静音状态变化
        setParticipants(prev =>
          prev.map(p => p.userId === userId ? { ...p, isMuted: type === 'mute' } : p)
        );
        break;
    }
  };

  // 创建PeerConnection
  const createPeerConnection = async (remoteUserId: string, createOffer: boolean) => {
    const pc = new RTCPeerConnection({
      iceServers: [
        { urls: 'stun:stun.l.google.com:19302' },
        { urls: 'stun:stun1.l.google.com:19302' },
      ],
    });

    peerConnections.current.set(remoteUserId, pc);

    // 添加本地流
    if (localStream) {
      localStream.getAudioTracks().forEach((track: any) => {
        pc.addTrack(track, localStream);
      });
    }

    // 监听远程流
    pc.ontrack = (event: any) => {
      console.log('[Meeting] Received remote stream');
      // 播放远程音频
      if (event.streams && event.streams[0]) {
        Audio.setAudioMode({ speaker: isSpeakerOn, playThroughEarpieceAndroid: !isSpeakerOn });
        Audio.startRemoteStreamAudio(event.streams[0]);
      }
    };

    // 监听ICE候选
    pc.onicecandidate = (event: any) => {
      if (event.candidate && wsRef.current?.readyState === WebSocket.OPEN) {
        wsRef.current.send(JSON.stringify({
          type: 'ice-candidate',
          targetUserId: remoteUserId,
          candidate: event.candidate,
        }));
      }
    };

    // 如果需要创建offer
    if (createOffer) {
      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);
      wsRef.current?.send(JSON.stringify({
        type: 'offer',
        targetUserId: remoteUserId,
        sdp: offer,
      }));
    }

    return pc;
  };

  // 处理offer
  const handleOffer = async (fromUserId: string, sdp: any) => {
    const pc = await createPeerConnection(fromUserId, false);
    await pc.setRemoteDescription(new RTCSessionDescription(sdp));
    const answer = await pc.createAnswer();
    await pc.setLocalDescription(answer);
    wsRef.current?.send(JSON.stringify({
      type: 'answer',
      targetUserId: fromUserId,
      sdp: answer,
    }));
  };

  // 处理answer
  const handleAnswer = async (fromUserId: string, sdp: any) => {
    const pc = peerConnections.current.get(fromUserId);
    if (pc) {
      await pc.setRemoteDescription(new RTCSessionDescription(sdp));
    }
  };

  // 处理ICE候选
  const handleIceCandidate = async (fromUserId: string, candidate: any) => {
    const pc = peerConnections.current.get(fromUserId);
    if (pc) {
      await pc.addIceCandidate(new RTCIceCandidate(candidate));
    }
  };

  // 切换静音
  const toggleMute = () => {
    if (localStream) {
      const audioTrack = localStream.getAudioTracks()[0];
      if (audioTrack) {
        audioTrack.enabled = isMuted;
        setIsMuted(!isMuted);

        // 通知其他用户
        if (wsRef.current?.readyState === WebSocket.OPEN) {
          wsRef.current.send(JSON.stringify({
            type: isMuted ? 'unmute' : 'mute',
            userId: user?.id,
          }));
        }
      }
    }
  };

  // 切换扬声器
  const toggleSpeaker = () => {
    setIsSpeakerOn(!isSpeakerOn);
    // 在移动端，扬声器切换通常由系统处理
  };

  // 离开会议
  const leaveMeeting = async () => {
    Alert.alert('离开会议', '确定要离开会议吗？', [
      { text: '取消', style: 'cancel' },
      {
        text: '确定',
        style: 'destructive',
        onPress: async () => {
          try {
            // 离开会议API
            const token = await AsyncStorage.getItem('auth_token');
            const baseUrl = getBaseUrl();
            await fetch(
              `${baseUrl}/api/v1/meetings/${meetingId}/leave`,
              {
                method: 'POST',
                headers: { 'Authorization': `Bearer ${token}` },
              }
            );
          } catch (error) {
            console.error('Leave meeting error:', error);
          }

          // 关闭所有连接
          peerConnections.current.forEach((pc: any) => pc.close());
          peerConnections.current.clear();
          
          if (localStream) {
            localStream.getAudioTracks().forEach((track: any) => track.stop());
          }
          
          if (wsRef.current) {
            wsRef.current.close();
          }

          router.back();
        },
      },
    ]);
  };

  // 初始化
  useEffect(() => {
    fetchMeetingInfo().then(() => {
      joinMeeting();
    });

    return () => {
      // 清理
      if (localStream) {
        localStream.getAudioTracks().forEach((track: any) => track.stop());
      }
      if (wsRef.current) {
        wsRef.current.close();
      }
      peerConnections.current.forEach((pc: any) => pc.close());
    };
  }, [meetingId]);

  const styles = useMemo(() => createStyles(theme), [theme]);

  if (loading || joining) {
    return (
      <Screen backgroundColor="#1A1A2E">
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#10B981" />
          <Text style={styles.loadingText}>
            {joining ? '正在加入会议...' : '加载中...'}
          </Text>
        </View>
      </Screen>
    );
  }

  return (
    <Screen backgroundColor="#1A1A2E" statusBarStyle="light">
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerInfo}>
            <Text style={styles.meetingTitle}>{groupName}</Text>
            <View style={styles.statusRow}>
              <View style={[styles.statusDot, wsConnected && styles.statusDotConnected]} />
              <Text style={styles.statusText}>
                {wsConnected ? `${participants.length} 人在线` : '连接中...'}
              </Text>
            </View>
          </View>
          <TouchableOpacity style={styles.leaveButton} onPress={leaveMeeting}>
            <Ionicons name="call" size={20} color="#FFFFFF" style={{ transform: [{ rotate: '135deg' }] }} />
          </TouchableOpacity>
        </View>

        {/* Participants Grid */}
        <ScrollView style={styles.participantsContainer} contentContainerStyle={styles.participantsContent}>
          {participants.map((participant) => (
            <View key={participant.userId} style={styles.participantCard}>
              <View style={styles.avatarContainer}>
                <View style={styles.avatar}>
                  <Ionicons name="person" size={32} color="#FFFFFF" />
                </View>
                {participant.isMuted && (
                  <View style={styles.mutedIcon}>
                    <Ionicons name="mic-off" size={12} color="#FFFFFF" />
                  </View>
                )}
              </View>
              <Text style={styles.participantName} numberOfLines={1}>
                {participant.username}
                {participant.userId === meeting?.hostUserId && ' (主持)'}
              </Text>
            </View>
          ))}
        </ScrollView>

        {/* Control Bar */}
        <View style={styles.controlBar}>
          <TouchableOpacity
            style={[styles.controlButton, isMuted && styles.controlButtonMuted]}
            onPress={toggleMute}
          >
            <Ionicons
              name={isMuted ? 'mic-off' : 'mic'}
              size={24}
              color="#FFFFFF"
            />
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.controlButton, !isSpeakerOn && styles.controlButtonMuted]}
            onPress={toggleSpeaker}
          >
            <Ionicons
              name={isSpeakerOn ? 'volume-high' : 'volume-mute'}
              size={24}
              color="#FFFFFF"
            />
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.controlButton, styles.leaveControlButton]}
            onPress={leaveMeeting}
          >
            <Ionicons name="call" size={24} color="#FFFFFF" style={{ transform: [{ rotate: '135deg' }] }} />
          </TouchableOpacity>
        </View>
      </View>
    </Screen>
  );
}

const createStyles = (theme: any) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1A1A2E',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#1A1A2E',
  },
  loadingText: {
    color: '#FFFFFF',
    marginTop: 16,
    fontSize: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 16,
    backgroundColor: '#16213E',
  },
  headerInfo: {
    flex: 1,
  },
  meetingTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#6B7280',
    marginRight: 6,
  },
  statusDotConnected: {
    backgroundColor: '#10B981',
  },
  statusText: {
    fontSize: 14,
    color: '#9CA3AF',
  },
  leaveButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#EF4444',
    justifyContent: 'center',
    alignItems: 'center',
  },
  participantsContainer: {
    flex: 1,
  },
  participantsContent: {
    padding: 16,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-start',
  },
  participantCard: {
    width: '30%',
    aspectRatio: 0.8,
    marginBottom: 16,
    marginHorizontal: '1.5%',
    backgroundColor: '#16213E',
    borderRadius: 16,
    padding: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarContainer: {
    position: 'relative',
    marginBottom: 8,
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#374151',
    justifyContent: 'center',
    alignItems: 'center',
  },
  mutedIcon: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#EF4444',
    justifyContent: 'center',
    alignItems: 'center',
  },
  participantName: {
    fontSize: 13,
    color: '#FFFFFF',
    textAlign: 'center',
  },
  controlBar: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 24,
    paddingHorizontal: 20,
    backgroundColor: '#16213E',
    gap: 20,
  },
  controlButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#374151',
    justifyContent: 'center',
    alignItems: 'center',
  },
  controlButtonMuted: {
    backgroundColor: '#EF4444',
  },
  leaveControlButton: {
    backgroundColor: '#EF4444',
    width: 64,
    height: 64,
    borderRadius: 32,
  },
});
