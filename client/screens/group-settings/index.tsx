import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  View,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Modal,
  ActivityIndicator,
  Alert,
  FlatList,
  Switch,
} from 'react-native';
import { useFocusEffect } from 'expo-router';
import { FontAwesome6 } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Screen } from '@/components/Screen';
import { ThemedText } from '@/components/ThemedText';
import { useTheme } from '@/hooks/useTheme';
import { useSafeRouter, useSafeSearchParams } from '@/hooks/useSafeRouter';
import { useAuth } from '@/contexts/AuthContext';
import { createStyles } from './styles';

interface Member {
  id: string;
  userId: string;
  userName: string;
  role: 'owner' | 'admin' | 'member';
  joinedAt: string;
}

interface GroupBot {
  id: string;
  botId: string;
  name: string;
  description: string;
  avatarUrl: string;
  triggerKeywords: string[];
  isActive: boolean;
}

interface AvailableBot {
  id: string;
  name: string;
  description: string;
  triggerKeywords: string[];
}

interface Friend {
  id: string;
  friendId: string;
  friendName: string;
  phone: string;
  avatarUrl: string;
}

interface GroupInfo {
  id: string;
  name: string;
  description: string;
  ownerId: string;
  memberCount: number;
  announcement?: string;
  joinSetting?: 'free' | 'admin_approval' | 'invite_only';
  messageFrequency?: 'unlimited' | 'limited';
  autoDelete?: boolean;
  autoDeleteDays?: number;
  capacity?: number;
  isPinned?: boolean;
  isMuted?: boolean;
  myNickname?: string;
}

export default function GroupSettingsScreen() {
  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const router = useSafeRouter();
  const params = useSafeSearchParams<{ groupId: string }>();
  const { user } = useAuth();

  const [group, setGroup] = useState<GroupInfo | null>(null);
  const [members, setMembers] = useState<Member[]>([]);
  const [bots, setBots] = useState<GroupBot[]>([]);
  const [loading, setLoading] = useState(true);
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [editName, setEditName] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [saving, setSaving] = useState(false);
  const [addBotModalVisible, setAddBotModalVisible] = useState(false);
  const [availableBots, setAvailableBots] = useState<AvailableBot[]>([]);
  const [loadingBots, setLoadingBots] = useState(false);
  const [inviteModalVisible, setInviteModalVisible] = useState(false);
  const [friends, setFriends] = useState<Friend[]>([]);
  const [selectedFriends, setSelectedFriends] = useState<Set<string>>(new Set());
  const [loadingFriends, setLoadingFriends] = useState(false);
  const [inviting, setInviting] = useState(false);
  
  // 设置项状态
  const [isPinned, setIsPinned] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [announcementModalVisible, setAnnouncementModalVisible] = useState(false);
  const [announcement, setAnnouncement] = useState('');

  const groupId = params.groupId;

  const fetchData = useCallback(async () => {
    if (!groupId) {
      setLoading(false);
      return;
    }

    try {
      const token = await AsyncStorage.getItem('auth_token');
      const baseUrl = process.env.EXPO_PUBLIC_BACKEND_BASE_URL;

      const [settingsRes, botsRes] = await Promise.all([
        fetch(`${baseUrl}/api/v1/plaza/groups/${groupId}/settings`, {
          headers: { 'Authorization': `Bearer ${token}` },
        }),
        fetch(`${baseUrl}/api/v1/plaza/groups/${groupId}/bots`, {
          headers: { 'Authorization': `Bearer ${token}` },
        }),
      ]);

      const settingsData = await settingsRes.json();
      if (settingsData.success) {
        setGroup(settingsData.data?.group);
        setMembers(settingsData.data?.members || []);
        setIsPinned(settingsData.data?.group?.isPinned || false);
        setIsMuted(settingsData.data?.group?.isMuted || false);
        setAnnouncement(settingsData.data?.group?.announcement || '');
      }

      const botsData = await botsRes.json();
      if (botsData.success) {
        setBots(botsData.data || []);
      }
    } catch (error) {
      console.error('Fetch group settings error:', error);
    } finally {
      setLoading(false);
    }
  }, [groupId]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // 权限判断
  const normalizeUuid = (uuid: string | undefined) => uuid?.replace(/-/g, '').toLowerCase();
  const normalizedOwnerId = normalizeUuid(group?.ownerId);
  const normalizedUserId = normalizeUuid(user?.id);
  const isOwner = normalizedOwnerId && normalizedUserId && normalizedOwnerId === normalizedUserId;
  const currentMember = members.find(m => normalizeUuid(m.userId) === normalizedUserId);
  const isAdmin = currentMember?.role === 'admin';
  const canManageBots = isOwner || isAdmin;

  const fetchAvailableBots = async () => {
    setLoadingBots(true);
    try {
      const token = await AsyncStorage.getItem('auth_token');
      const baseUrl = process.env.EXPO_PUBLIC_BACKEND_BASE_URL;

      const response = await fetch(`${baseUrl}/api/v1/plaza/available-bots`, {
        headers: { 'Authorization': `Bearer ${token}` },
      });

      const data = await response.json();
      if (data.success) {
        const addedBotIds = new Set(bots.map(b => b.botId));
        setAvailableBots((data.data || []).filter((b: AvailableBot) => !addedBotIds.has(b.id)));
      }
    } catch (error) {
      console.error('Fetch available bots error:', error);
    } finally {
      setLoadingBots(false);
    }
  };

  const handleOpenAddBot = () => {
    fetchAvailableBots();
    setAddBotModalVisible(true);
  };

  const fetchFriends = async () => {
    setLoadingFriends(true);
    try {
      const token = await AsyncStorage.getItem('auth_token');
      const baseUrl = process.env.EXPO_PUBLIC_BACKEND_BASE_URL;

      const response = await fetch(`${baseUrl}/api/v1/plaza/friends`, {
        headers: { 'Authorization': `Bearer ${token}` },
      });

      const data = await response.json();
      if (data.success) {
        const memberUserIds = new Set(members.map(m => m.userId));
        const availableFriends = (data.data || []).filter((f: Friend) => !memberUserIds.has(f.friendId));
        setFriends(availableFriends);
      }
    } catch (error) {
      console.error('Fetch friends error:', error);
    } finally {
      setLoadingFriends(false);
    }
  };

  const handleOpenInvite = () => {
    setSelectedFriends(new Set());
    fetchFriends();
    setInviteModalVisible(true);
  };

  const toggleFriendSelection = (friendId: string) => {
    const newSelected = new Set(selectedFriends);
    if (newSelected.has(friendId)) {
      newSelected.delete(friendId);
    } else {
      newSelected.add(friendId);
    }
    setSelectedFriends(newSelected);
  };

  const handleInviteFriends = async () => {
    if (selectedFriends.size === 0) {
      Alert.alert('提示', '请选择要邀请的好友');
      return;
    }

    setInviting(true);
    try {
      const token = await AsyncStorage.getItem('auth_token');
      const baseUrl = process.env.EXPO_PUBLIC_BACKEND_BASE_URL;

      const response = await fetch(`${baseUrl}/api/v1/plaza/groups/${groupId}/invite`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ friendIds: Array.from(selectedFriends) }),
      });

      const data = await response.json();
      if (data.success) {
        setInviteModalVisible(false);
        Alert.alert('成功', data.message || '邀请成功');
        fetchData();
      } else {
        Alert.alert('错误', data.message || '邀请失败');
      }
    } catch (error) {
      console.error('Invite friends error:', error);
      Alert.alert('错误', '邀请失败');
    } finally {
      setInviting(false);
    }
  };

  const handleAddBot = async (botId: string) => {
    try {
      const token = await AsyncStorage.getItem('auth_token');
      const baseUrl = process.env.EXPO_PUBLIC_BACKEND_BASE_URL;

      const response = await fetch(`${baseUrl}/api/v1/plaza/groups/${groupId}/bots`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ botId }),
      });

      const data = await response.json();
      if (data.success) {
        setAddBotModalVisible(false);
        fetchData();
      } else {
        Alert.alert('错误', data.message || '添加失败');
      }
    } catch (error) {
      console.error('Add bot error:', error);
      Alert.alert('错误', '添加失败');
    }
  };

  const handleRemoveBot = (botId: string, botName: string) => {
    Alert.alert(
      '移除机器人',
      `确定要将机器人「${botName}」移出群组吗？`,
      [
        { text: '取消', style: 'cancel' },
        {
          text: '确定',
          style: 'destructive',
          onPress: async () => {
            try {
              const token = await AsyncStorage.getItem('auth_token');
              const baseUrl = process.env.EXPO_PUBLIC_BACKEND_BASE_URL;

              const response = await fetch(
                `${baseUrl}/api/v1/plaza/groups/${groupId}/bots/${botId}`,
                {
                  method: 'DELETE',
                  headers: { 'Authorization': `Bearer ${token}` },
                }
              );

              const data = await response.json();
              if (data.success) {
                fetchData();
              } else {
                Alert.alert('错误', data.message || '移除失败');
              }
            } catch (error) {
              console.error('Remove bot error:', error);
              Alert.alert('错误', '移除失败');
            }
          },
        },
      ]
    );
  };

  const handleEditGroup = () => {
    if (group) {
      setEditName(group.name);
      setEditDesc(group.description || '');
      setEditModalVisible(true);
    }
  };

  const handleSaveEdit = async () => {
    if (!editName.trim()) {
      Alert.alert('错误', '群名称不能为空');
      return;
    }

    setSaving(true);
    try {
      const token = await AsyncStorage.getItem('auth_token');
      const baseUrl = process.env.EXPO_PUBLIC_BACKEND_BASE_URL;

      const response = await fetch(
        `${baseUrl}/api/v1/plaza/groups/${groupId}`,
        {
          method: 'PUT',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            name: editName.trim(),
            description: editDesc.trim(),
          }),
        }
      );

      const data = await response.json();
      if (data.success) {
        setEditModalVisible(false);
        fetchData();
      } else {
        Alert.alert('错误', data.message || '保存失败');
      }
    } catch (error) {
      console.error('Save group error:', error);
      Alert.alert('错误', '保存失败，请重试');
    } finally {
      setSaving(false);
    }
  };

  const handleSetAdmin = async (memberUserId: string, makeAdmin: boolean) => {
    try {
      const token = await AsyncStorage.getItem('auth_token');
      const baseUrl = process.env.EXPO_PUBLIC_BACKEND_BASE_URL;

      const response = await fetch(
        `${baseUrl}/api/v1/plaza/groups/${groupId}/members/${memberUserId}/role`,
        {
          method: 'PUT',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            role: makeAdmin ? 'admin' : 'member',
          }),
        }
      );

      const data = await response.json();
      if (data.success) {
        fetchData();
      } else {
        Alert.alert('错误', data.message || '操作失败');
      }
    } catch (error) {
      console.error('Set admin error:', error);
      Alert.alert('错误', '操作失败');
    }
  };

  const handleKickMember = (memberUserId: string, memberName: string) => {
    Alert.alert(
      '确认踢出',
      `确定要将 ${memberName} 移出群组吗？`,
      [
        { text: '取消', style: 'cancel' },
        {
          text: '确定',
          style: 'destructive',
          onPress: async () => {
            try {
              const token = await AsyncStorage.getItem('auth_token');
              const baseUrl = process.env.EXPO_PUBLIC_BACKEND_BASE_URL;

              const response = await fetch(
                `${baseUrl}/api/v1/plaza/groups/${groupId}/members/${memberUserId}`,
                {
                  method: 'DELETE',
                  headers: { 'Authorization': `Bearer ${token}` },
                }
              );

              const data = await response.json();
              if (data.success) {
                fetchData();
              } else {
                Alert.alert('错误', data.message || '操作失败');
              }
            } catch (error) {
              console.error('Kick member error:', error);
              Alert.alert('错误', '操作失败');
            }
          },
        },
      ]
    );
  };

  const handleDismissGroup = () => {
    Alert.alert(
      '解散群组',
      '确定要解散群组吗？此操作不可撤销。',
      [
        { text: '取消', style: 'cancel' },
        {
          text: '解散',
          style: 'destructive',
          onPress: async () => {
            try {
              const token = await AsyncStorage.getItem('auth_token');
              const baseUrl = process.env.EXPO_PUBLIC_BACKEND_BASE_URL;

              const response = await fetch(
                `${baseUrl}/api/v1/plaza/groups/${groupId}`,
                {
                  method: 'DELETE',
                  headers: { 'Authorization': `Bearer ${token}` },
                }
              );

              const data = await response.json();
              if (data.success) {
                router.back();
              } else {
                Alert.alert('错误', data.message || '解散失败');
              }
            } catch (error) {
              console.error('Dismiss group error:', error);
              Alert.alert('错误', '解散失败');
            }
          },
        },
      ]
    );
  };

  const handleLeaveGroup = () => {
    Alert.alert(
      '退出群组',
      '确定要退出该群组吗？',
      [
        { text: '取消', style: 'cancel' },
        {
          text: '退出',
          style: 'destructive',
          onPress: async () => {
            try {
              const token = await AsyncStorage.getItem('auth_token');
              const baseUrl = process.env.EXPO_PUBLIC_BACKEND_BASE_URL;

              const response = await fetch(
                `${baseUrl}/api/v1/plaza/groups/${groupId}/leave`,
                {
                  method: 'POST',
                  headers: { 'Authorization': `Bearer ${token}` },
                }
              );

              const data = await response.json();
              if (data.success) {
                router.back();
              } else {
                Alert.alert('错误', data.message || '退出失败');
              }
            } catch (error) {
              console.error('Leave group error:', error);
              Alert.alert('错误', '退出失败');
            }
          },
        },
      ]
    );
  };

  const handleClearHistory = () => {
    Alert.alert(
      '清除历史记录',
      '确定要清除本群的所有聊天记录吗？此操作不可撤销。',
      [
        { text: '取消', style: 'cancel' },
        {
          text: '清除',
          style: 'destructive',
          onPress: async () => {
            try {
              const token = await AsyncStorage.getItem('auth_token');
              const baseUrl = process.env.EXPO_PUBLIC_BACKEND_BASE_URL;

              const response = await fetch(
                `${baseUrl}/api/v1/plaza/groups/${groupId}/messages`,
                {
                  method: 'DELETE',
                  headers: { 'Authorization': `Bearer ${token}` },
                }
              );

              const data = await response.json();
              if (data.success) {
                Alert.alert('成功', '聊天记录已清除');
              } else {
                Alert.alert('错误', data.message || '清除失败');
              }
            } catch (error) {
              console.error('Clear history error:', error);
              Alert.alert('错误', '清除失败');
            }
          },
        },
      ]
    );
  };

  const handleSaveAnnouncement = async () => {
    setSaving(true);
    try {
      const token = await AsyncStorage.getItem('auth_token');
      const baseUrl = process.env.EXPO_PUBLIC_BACKEND_BASE_URL;

      const response = await fetch(
        `${baseUrl}/api/v1/plaza/groups/${groupId}`,
        {
          method: 'PUT',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ announcement: announcement.trim() }),
        }
      );

      const data = await response.json();
      if (data.success) {
        setAnnouncementModalVisible(false);
        fetchData();
      } else {
        Alert.alert('错误', data.message || '保存失败');
      }
    } catch (error) {
      console.error('Save announcement error:', error);
      Alert.alert('错误', '保存失败');
    } finally {
      setSaving(false);
    }
  };

  const getInitial = (name: string) => {
    return name?.charAt(0).toUpperCase() || '?';
  };

  const getJoinSettingText = (setting?: string) => {
    switch (setting) {
      case 'free': return '自由加入';
      case 'admin_approval': return '管理员审核';
      case 'invite_only': return '仅邀请';
      default: return '管理员审核';
    }
  };

  const getMessageFrequencyText = (setting?: string) => {
    return setting === 'limited' ? '限制' : '不限制';
  };

  const getAutoDeleteText = (autoDelete?: boolean, days?: number) => {
    if (!autoDelete) return '关闭';
    return `${days || 7}天后删除`;
  };

  if (loading) {
    return (
      <Screen backgroundColor="#000000" statusBarStyle="light">
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#F59E0B" />
        </View>
      </Screen>
    );
  }

  if (!group) {
    return (
      <Screen backgroundColor="#000000" statusBarStyle="light">
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <FontAwesome6 name="arrow-left" size={20} color="#FFFFFF" />
          </TouchableOpacity>
          <ThemedText variant="h4" style={styles.headerTitle}>群设置</ThemedText>
        </View>
        <ThemedText style={styles.emptyText}>群组不存在</ThemedText>
      </Screen>
    );
  }

  return (
    <Screen backgroundColor="#000000" statusBarStyle="light">
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <FontAwesome6 name="arrow-left" size={20} color="#FFFFFF" />
        </TouchableOpacity>
        <ThemedText variant="h4" style={styles.headerTitle}>群设置</ThemedText>
        <TouchableOpacity style={styles.shareButton}>
          <FontAwesome6 name="share-from-square" size={18} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Group Info Card */}
        <TouchableOpacity style={styles.groupInfoCard} onPress={isOwner ? handleEditGroup : undefined}>
          <View style={styles.groupAvatar}>
            <ThemedText style={styles.groupAvatarText}>{getInitial(group.name)}</ThemedText>
          </View>
          <View style={styles.groupInfoContent}>
            <ThemedText variant="h4" style={styles.groupName}>{group.name}</ThemedText>
            <ThemedText variant="small" style={styles.groupMemberCount}>
              {members.length} 人
            </ThemedText>
          </View>
          <FontAwesome6 name="chevron-right" size={16} color="#6B7280" />
        </TouchableOpacity>

        {/* Settings List */}
        <View style={styles.settingsList}>
          {/* 公告 */}
          <TouchableOpacity style={styles.settingItem} onPress={() => setAnnouncementModalVisible(true)}>
            <ThemedText variant="body" style={styles.settingLabel}>公告</ThemedText>
            <FontAwesome6 name="chevron-right" size={14} color="#6B7280" />
          </TouchableOpacity>

          {/* 查找聊天记录 */}
          <TouchableOpacity style={styles.settingItem}>
            <ThemedText variant="body" style={styles.settingLabel}>查找聊天记录</ThemedText>
            <FontAwesome6 name="chevron-right" size={14} color="#6B7280" />
          </TouchableOpacity>

          {/* AI助手 */}
          <TouchableOpacity style={styles.settingItem} onPress={handleOpenAddBot}>
            <ThemedText variant="body" style={styles.settingLabel}>AI助手</ThemedText>
            <View style={styles.settingRight}>
              {bots.length > 0 && (
                <ThemedText variant="small" style={styles.settingValue}>{bots.length}个</ThemedText>
              )}
              <FontAwesome6 name="chevron-right" size={14} color="#6B7280" />
            </View>
          </TouchableOpacity>

          {/* 进群设置 */}
          <TouchableOpacity style={styles.settingItemWithDesc}>
            <View style={styles.settingLeft}>
              <ThemedText variant="body" style={styles.settingLabel}>进群设置</ThemedText>
              <ThemedText variant="caption" style={styles.settingDesc}>设置成员加入的条件</ThemedText>
            </View>
            <View style={styles.settingRight}>
              <ThemedText variant="small" style={styles.settingValue}>
                {getJoinSettingText(group.joinSetting)}
              </ThemedText>
              <FontAwesome6 name="chevron-right" size={14} color="#6B7280" />
            </View>
          </TouchableOpacity>

          {/* 发言频率 */}
          <TouchableOpacity style={styles.settingItemWithDesc}>
            <View style={styles.settingLeft}>
              <ThemedText variant="body" style={styles.settingLabel}>发言频率</ThemedText>
              <ThemedText variant="caption" style={styles.settingDesc}>发言频率限制</ThemedText>
            </View>
            <View style={styles.settingRight}>
              <ThemedText variant="small" style={styles.settingValue}>
                {getMessageFrequencyText(group.messageFrequency)}
              </ThemedText>
              <FontAwesome6 name="chevron-right" size={14} color="#6B7280" />
            </View>
          </TouchableOpacity>

          {/* 自动删除 */}
          <TouchableOpacity style={styles.settingItemWithDesc}>
            <View style={styles.settingLeft}>
              <ThemedText variant="body" style={styles.settingLabel}>自动删除</ThemedText>
              <ThemedText variant="caption" style={styles.settingDesc}>定时销毁聊天记录</ThemedText>
            </View>
            <View style={styles.settingRight}>
              <ThemedText variant="small" style={styles.settingValue}>
                {getAutoDeleteText(group.autoDelete, group.autoDeleteDays)}
              </ThemedText>
              <FontAwesome6 name="chevron-right" size={14} color="#6B7280" />
            </View>
          </TouchableOpacity>

          {/* 群容量 */}
          <TouchableOpacity style={styles.settingItemWithDesc}>
            <View style={styles.settingLeft}>
              <ThemedText variant="body" style={styles.settingLabel}>群容量</ThemedText>
              <ThemedText variant="caption" style={styles.settingDesc}>任何人可花费BOX/USDT进行扩充</ThemedText>
            </View>
            <View style={styles.settingRight}>
              <ThemedText variant="small" style={styles.settingValue}>
                {group.capacity || 50000}
              </ThemedText>
              <FontAwesome6 name="chevron-right" size={14} color="#6B7280" />
            </View>
          </TouchableOpacity>

          {/* 置顶 */}
          <View style={styles.settingItem}>
            <ThemedText variant="body" style={styles.settingLabel}>置顶</ThemedText>
            <Switch
              value={isPinned}
              onValueChange={setIsPinned}
              trackColor={{ false: '#374151', true: '#F59E0B' }}
              thumbColor="#FFFFFF"
            />
          </View>

          {/* 消息免打扰 */}
          <View style={styles.settingItem}>
            <ThemedText variant="body" style={styles.settingLabel}>消息免打扰</ThemedText>
            <Switch
              value={isMuted}
              onValueChange={setIsMuted}
              trackColor={{ false: '#374151', true: '#F59E0B' }}
              thumbColor="#FFFFFF"
            />
          </View>

          {/* 我在本群的昵称 */}
          <TouchableOpacity style={styles.settingItem}>
            <ThemedText variant="body" style={styles.settingLabel}>我在本群的昵称</ThemedText>
            <View style={styles.settingRight}>
              {group.myNickname && (
                <ThemedText variant="small" style={styles.settingValue}>{group.myNickname}</ThemedText>
              )}
              <FontAwesome6 name="chevron-right" size={14} color="#6B7280" />
            </View>
          </TouchableOpacity>

          {/* 邀请好友 */}
          {isOwner && (
            <TouchableOpacity style={styles.settingItem} onPress={handleOpenInvite}>
              <ThemedText variant="body" style={styles.settingLabel}>邀请好友</ThemedText>
              <FontAwesome6 name="chevron-right" size={14} color="#6B7280" />
            </TouchableOpacity>
          )}
        </View>

        {/* Danger Zone */}
        <View style={styles.dangerSection}>
          <TouchableOpacity style={styles.dangerItem} onPress={handleClearHistory}>
            <ThemedText variant="body" style={styles.dangerText}>清除历史记录</ThemedText>
          </TouchableOpacity>
          {isOwner ? (
            <TouchableOpacity style={styles.dangerItem} onPress={handleDismissGroup}>
              <ThemedText variant="body" style={styles.dangerText}>解散群组</ThemedText>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity style={styles.dangerItem} onPress={handleLeaveGroup}>
              <ThemedText variant="body" style={styles.dangerText}>退出</ThemedText>
            </TouchableOpacity>
          )}
        </View>
      </ScrollView>

      {/* Add Bot Modal */}
      <Modal
        visible={addBotModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setAddBotModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <ThemedText variant="h4" style={styles.modalTitle}>添加AI助手</ThemedText>
              <TouchableOpacity style={styles.modalClose} onPress={() => setAddBotModalVisible(false)}>
                <FontAwesome6 name="xmark" size={16} color="#FFFFFF" />
              </TouchableOpacity>
            </View>

            {loadingBots ? (
              <ActivityIndicator size="large" color="#F59E0B" style={{ marginVertical: 40 }} />
            ) : availableBots.length === 0 ? (
              <View style={styles.emptyModal}>
                <ThemedText variant="body" style={styles.emptyModalText}>暂无可添加的AI助手</ThemedText>
              </View>
            ) : (
              <FlatList
                data={availableBots}
                keyExtractor={(item) => item.id}
                style={{ maxHeight: 400 }}
                renderItem={({ item }) => (
                  <TouchableOpacity style={styles.botOption} onPress={() => handleAddBot(item.id)}>
                    <View style={styles.botOptionIcon}>
                      <FontAwesome6 name="robot" size={24} color="#F59E0B" />
                    </View>
                    <View style={styles.botOptionInfo}>
                      <ThemedText variant="body" style={styles.botOptionName}>{item.name}</ThemedText>
                      <ThemedText variant="caption" style={styles.botOptionDesc}>
                        {item.description || '暂无描述'}
                      </ThemedText>
                    </View>
                    <FontAwesome6 name="plus" size={16} color="#F59E0B" />
                  </TouchableOpacity>
                )}
              />
            )}

            {/* 已添加的机器人列表 */}
            {bots.length > 0 && (
              <>
                <View style={styles.divider} />
                <ThemedText variant="small" style={styles.dividerTitle}>已添加的AI助手</ThemedText>
                {bots.map((bot) => (
                  <View key={bot.id} style={styles.botOption}>
                    <View style={styles.botOptionIcon}>
                      <FontAwesome6 name="robot" size={24} color="#22C55E" />
                    </View>
                    <View style={styles.botOptionInfo}>
                      <ThemedText variant="body" style={styles.botOptionName}>{bot.name}</ThemedText>
                      <ThemedText variant="caption" style={styles.botOptionDesc}>
                        触发词: {bot.triggerKeywords?.slice(0, 3).join('、') || '无'}
                      </ThemedText>
                    </View>
                    {canManageBots && (
                      <TouchableOpacity onPress={() => handleRemoveBot(bot.id, bot.name)}>
                        <FontAwesome6 name="trash" size={16} color="#EF4444" />
                      </TouchableOpacity>
                    )}
                  </View>
                ))}
              </>
            )}
          </View>
        </View>
      </Modal>

      {/* Edit Group Modal */}
      <Modal
        visible={editModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setEditModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <ThemedText variant="h4" style={styles.modalTitle}>编辑群信息</ThemedText>
              <TouchableOpacity style={styles.modalClose} onPress={() => setEditModalVisible(false)}>
                <FontAwesome6 name="xmark" size={16} color="#FFFFFF" />
              </TouchableOpacity>
            </View>

            <TextInput
              style={styles.input}
              placeholder="群名称"
              placeholderTextColor="#6B7280"
              value={editName}
              onChangeText={setEditName}
              maxLength={50}
            />

            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="群简介（选填）"
              placeholderTextColor="#6B7280"
              value={editDesc}
              onChangeText={setEditDesc}
              multiline
              maxLength={200}
            />

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => setEditModalVisible(false)}
              >
                <ThemedText variant="bodyMedium" style={styles.cancelButtonText}>取消</ThemedText>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.submitButton]}
                onPress={handleSaveEdit}
                disabled={saving}
              >
                {saving ? (
                  <ActivityIndicator size="small" color="#000000" />
                ) : (
                  <ThemedText variant="bodyMedium" style={styles.submitButtonText}>保存</ThemedText>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Announcement Modal */}
      <Modal
        visible={announcementModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setAnnouncementModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <ThemedText variant="h4" style={styles.modalTitle}>群公告</ThemedText>
              <TouchableOpacity style={styles.modalClose} onPress={() => setAnnouncementModalVisible(false)}>
                <FontAwesome6 name="xmark" size={16} color="#FFFFFF" />
              </TouchableOpacity>
            </View>

            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="输入群公告内容..."
              placeholderTextColor="#6B7280"
              value={announcement}
              onChangeText={setAnnouncement}
              multiline
              maxLength={500}
            />

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => setAnnouncementModalVisible(false)}
              >
                <ThemedText variant="bodyMedium" style={styles.cancelButtonText}>取消</ThemedText>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.submitButton]}
                onPress={handleSaveAnnouncement}
                disabled={saving}
              >
                {saving ? (
                  <ActivityIndicator size="small" color="#000000" />
                ) : (
                  <ThemedText variant="bodyMedium" style={styles.submitButtonText}>保存</ThemedText>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Invite Friends Modal */}
      <Modal
        visible={inviteModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setInviteModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <ThemedText variant="h4" style={styles.modalTitle}>邀请好友进群</ThemedText>
              <TouchableOpacity style={styles.modalClose} onPress={() => setInviteModalVisible(false)}>
                <FontAwesome6 name="xmark" size={16} color="#FFFFFF" />
              </TouchableOpacity>
            </View>

            {loadingFriends ? (
              <ActivityIndicator size="large" color="#F59E0B" style={{ marginVertical: 40 }} />
            ) : friends.length === 0 ? (
              <View style={styles.emptyModal}>
                <FontAwesome6 name="users" size={40} color="#6B7280" />
                <ThemedText variant="body" style={styles.emptyModalText}>暂无可邀请的好友</ThemedText>
                <ThemedText variant="caption" style={styles.emptyModalSubtext}>
                  所有好友已在群中或您还没有添加好友
                </ThemedText>
              </View>
            ) : (
              <>
                <ThemedText variant="caption" style={styles.selectedCount}>
                  已选择 {selectedFriends.size} 人
                </ThemedText>
                <FlatList
                  data={friends}
                  keyExtractor={(item) => item.friendId}
                  style={{ maxHeight: 400 }}
                  renderItem={({ item }) => {
                    const isSelected = selectedFriends.has(item.friendId);
                    return (
                      <TouchableOpacity
                        style={[styles.friendOption, isSelected && styles.friendOptionSelected]}
                        onPress={() => toggleFriendSelection(item.friendId)}
                      >
                        <View style={styles.friendAvatar}>
                          <ThemedText style={styles.friendAvatarText}>{getInitial(item.friendName)}</ThemedText>
                        </View>
                        <ThemedText variant="body" style={styles.friendName}>{item.friendName}</ThemedText>
                        <View style={[styles.checkbox, isSelected && styles.checkboxSelected]}>
                          {isSelected && <FontAwesome6 name="check" size={12} color="#000000" />}
                        </View>
                      </TouchableOpacity>
                    );
                  }}
                />
                <View style={styles.modalActions}>
                  <TouchableOpacity
                    style={[styles.modalButton, styles.cancelButton]}
                    onPress={() => setInviteModalVisible(false)}
                  >
                    <ThemedText variant="bodyMedium" style={styles.cancelButtonText}>取消</ThemedText>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.modalButton, styles.submitButton, selectedFriends.size === 0 && styles.disabledButton]}
                    onPress={handleInviteFriends}
                    disabled={selectedFriends.size === 0 || inviting}
                  >
                    {inviting ? (
                      <ActivityIndicator size="small" color="#000000" />
                    ) : (
                      <ThemedText variant="bodyMedium" style={styles.submitButtonText}>
                        邀请 ({selectedFriends.size})
                      </ThemedText>
                    )}
                  </TouchableOpacity>
                </View>
              </>
            )}
          </View>
        </View>
      </Modal>
    </Screen>
  );
}
