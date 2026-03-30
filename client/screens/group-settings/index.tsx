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

interface GroupInfo {
  id: string;
  name: string;
  description: string;
  ownerId: string;
  memberCount: number;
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

  const groupId = params.groupId;

  const fetchData = useCallback(async () => {
    if (!groupId) {
      console.log('[GroupSettings] No groupId provided');
      setLoading(false);
      return;
    }

    console.log('[GroupSettings] Fetching data for groupId:', groupId);

    try {
      const token = await AsyncStorage.getItem('auth_token');
      const baseUrl = process.env.EXPO_PUBLIC_BACKEND_BASE_URL;

      console.log('[GroupSettings] Token exists:', !!token);
      console.log('[GroupSettings] Current user ID:', user?.id);
      console.log('[GroupSettings] API URL:', `${baseUrl}/api/v1/plaza/groups/${groupId}/settings`);

      const [settingsRes, botsRes] = await Promise.all([
        fetch(`${baseUrl}/api/v1/plaza/groups/${groupId}/settings`, {
          headers: { 'Authorization': `Bearer ${token}` },
        }),
        fetch(`${baseUrl}/api/v1/plaza/groups/${groupId}/bots`, {
          headers: { 'Authorization': `Bearer ${token}` },
        }),
      ]);

      const settingsData = await settingsRes.json();
      console.log('[GroupSettings] Settings response:', JSON.stringify(settingsData).slice(0, 500));
      
      if (settingsData.success) {
        setGroup(settingsData.data?.group);
        setMembers(settingsData.data?.members || []);
        console.log('[GroupSettings] Group owner ID:', settingsData.data?.group?.ownerId);
        console.log('[GroupSettings] Members:', JSON.stringify(settingsData.data?.members).slice(0, 200));
      } else {
        console.log('[GroupSettings] Settings API error:', settingsData.message);
      }

      const botsData = await botsRes.json();
      console.log('[GroupSettings] Bots response:', JSON.stringify(botsData).slice(0, 200));
      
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

  // 比较UUID时忽略连字符差异
  const normalizeUuid = (uuid: string | undefined) => uuid?.replace(/-/g, '').toLowerCase();
  const normalizedOwnerId = normalizeUuid(group?.ownerId);
  const normalizedUserId = normalizeUuid(user?.id);
  const isOwner = normalizedOwnerId && normalizedUserId && normalizedOwnerId === normalizedUserId;
  const currentMember = members.find(m => normalizeUuid(m.userId) === normalizedUserId);
  const isAdmin = currentMember?.role === 'admin';
  const canManageBots = isOwner || isAdmin;
  
  console.log('[GroupSettings] Permission check:', {
    userId: user?.id,
    normalizedUserId,
    ownerId: group?.ownerId,
    normalizedOwnerId,
    isOwner,
    currentMemberRole: currentMember?.role,
    isAdmin,
    canManageBots,
  });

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
        // 过滤掉已添加的机器人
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

  const getInitial = (name: string) => {
    return name?.charAt(0).toUpperCase() || '?';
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
          <ThemedText variant="h4" style={styles.headerTitle}>
            群设置
          </ThemedText>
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
        <ThemedText variant="h4" style={styles.headerTitle}>
          群设置
        </ThemedText>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Group Info */}
        <View style={styles.groupInfo}>
          <View style={styles.groupAvatar}>
            <ThemedText style={styles.groupAvatarText}>
              {getInitial(group.name)}
            </ThemedText>
          </View>
          <ThemedText variant="h3" style={styles.groupName}>
            {group.name}
          </ThemedText>
          {group.description && (
            <ThemedText variant="small" style={styles.groupDesc}>
              {group.description}
            </ThemedText>
          )}
        </View>

        {/* Members Section */}
        <View style={styles.sectionHeader}>
          <ThemedText variant="small" style={styles.sectionTitle}>
            群成员
          </ThemedText>
          <ThemedText variant="small" style={styles.memberCount}>
            {members.length} 人
          </ThemedText>
        </View>

        <View style={styles.memberList}>
          {members.map((member) => {
            const isSelf = member.userId === user?.id;
            const canManage = isOwner && !isSelf && member.role !== 'owner';

            return (
              <View key={member.id} style={styles.memberItem}>
                <View style={styles.memberAvatar}>
                  <ThemedText style={styles.memberAvatarText}>
                    {getInitial(member.userName)}
                  </ThemedText>
                </View>
                <View style={styles.memberInfo}>
                  <ThemedText variant="body" style={styles.memberName}>
                    {member.userName}
                    {isSelf && ' (我)'}
                  </ThemedText>
                  {member.role === 'owner' && (
                    <ThemedText variant="caption" style={styles.ownerBadge}>
                      群主
                    </ThemedText>
                  )}
                  {member.role === 'admin' && (
                    <ThemedText variant="caption" style={styles.adminBadge}>
                      管理员
                    </ThemedText>
                  )}
                </View>
                {canManage && (
                  <View style={styles.memberActions}>
                    <TouchableOpacity
                      style={styles.actionBtn}
                      onPress={() => handleSetAdmin(member.userId, member.role !== 'admin')}
                    >
                      <ThemedText variant="tiny" style={styles.actionBtnText}>
                        {member.role === 'admin' ? '取消管理' : '设为管理'}
                      </ThemedText>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.actionBtn, styles.dangerBtn]}
                      onPress={() => handleKickMember(member.userId, member.userName)}
                    >
                      <ThemedText variant="tiny" style={styles.dangerBtnText}>
                        踢出
                      </ThemedText>
                    </TouchableOpacity>
                  </View>
                )}
              </View>
            );
          })}
        </View>

        {/* Bots Section */}
        <View style={styles.sectionHeader}>
          <ThemedText variant="small" style={styles.sectionTitle}>
            群机器人
          </ThemedText>
          {canManageBots && (
            <TouchableOpacity style={styles.addBotButton} onPress={handleOpenAddBot}>
              <FontAwesome6 name="plus" size={14} color="#F59E0B" />
              <ThemedText variant="caption" style={styles.addBotText}>添加</ThemedText>
            </TouchableOpacity>
          )}
        </View>

        {bots.length > 0 ? (
          <View style={styles.memberList}>
            {bots.map((bot) => (
              <View key={bot.id} style={styles.memberItem}>
                <View style={[styles.memberAvatar, styles.botAvatar]}>
                  <FontAwesome6 name="robot" size={20} color="#F59E0B" />
                </View>
                <View style={styles.memberInfo}>
                  <ThemedText variant="body" style={styles.memberName}>
                    {bot.name}
                  </ThemedText>
                  <ThemedText variant="caption" style={styles.botKeywords}>
                    {bot.triggerKeywords?.slice(0, 3).join('、') || '无触发词'}
                  </ThemedText>
                </View>
                {canManageBots && (
                  <TouchableOpacity
                    style={[styles.actionBtn, styles.dangerBtn]}
                    onPress={() => handleRemoveBot(bot.id, bot.name)}
                  >
                    <ThemedText variant="tiny" style={styles.dangerBtnText}>
                      移除
                    </ThemedText>
                  </TouchableOpacity>
                )}
              </View>
            ))}
          </View>
        ) : (
          <View style={styles.emptyBots}>
            <ThemedText variant="caption" style={styles.emptyBotsText}>
              暂无机器人
            </ThemedText>
          </View>
        )}

        {/* Settings - Only for owner */}
        {isOwner && (
          <View style={styles.settingsSection}>
            <View style={styles.sectionHeader}>
              <ThemedText variant="small" style={styles.sectionTitle}>
                群管理
              </ThemedText>
            </View>
            <TouchableOpacity style={styles.settingItem} onPress={handleEditGroup}>
              <ThemedText variant="body" style={styles.settingLabel}>
                编辑群信息
              </ThemedText>
              <FontAwesome6 name="chevron-right" size={16} color="#6B7280" />
            </TouchableOpacity>
          </View>
        )}

        {/* Danger Zone */}
        <View style={styles.dangerSection}>
          {isOwner ? (
            <TouchableOpacity style={styles.dangerButton} onPress={handleDismissGroup}>
              <ThemedText variant="bodyMedium" style={styles.dangerButtonText}>
                解散群组
              </ThemedText>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity style={styles.leaveButton} onPress={handleLeaveGroup}>
              <ThemedText variant="bodyMedium" style={styles.leaveButtonText}>
                退出群组
              </ThemedText>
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
              <ThemedText variant="h4" style={styles.modalTitle}>添加机器人</ThemedText>
              <TouchableOpacity
                style={styles.modalClose}
                onPress={() => setAddBotModalVisible(false)}
              >
                <FontAwesome6 name="xmark" size={16} color="#FFFFFF" />
              </TouchableOpacity>
            </View>

            {loadingBots ? (
              <ActivityIndicator size="large" color="#F59E0B" style={{ marginVertical: 40 }} />
            ) : availableBots.length === 0 ? (
              <ThemedText style={styles.emptyBotsText}>
                暂无可添加的机器人
              </ThemedText>
            ) : (
              <FlatList
                data={availableBots}
                keyExtractor={(item) => item.id}
                style={{ maxHeight: 400 }}
                renderItem={({ item }) => (
                  <TouchableOpacity
                    style={styles.botOption}
                    onPress={() => handleAddBot(item.id)}
                  >
                    <View style={styles.botOptionIcon}>
                      <FontAwesome6 name="robot" size={24} color="#F59E0B" />
                    </View>
                    <View style={styles.botOptionInfo}>
                      <ThemedText variant="body" style={styles.botOptionName}>
                        {item.name}
                      </ThemedText>
                      <ThemedText variant="caption" style={styles.botOptionDesc}>
                        {item.description || '暂无描述'}
                      </ThemedText>
                      <ThemedText variant="tiny" style={styles.botOptionKeywords}>
                        触发词: {item.triggerKeywords?.join('、') || '无'}
                      </ThemedText>
                    </View>
                    <FontAwesome6 name="plus" size={16} color="#F59E0B" />
                  </TouchableOpacity>
                )}
              />
            )}
          </View>
        </View>
      </Modal>

      {/* Edit Modal */}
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
              <TouchableOpacity
                style={styles.modalClose}
                onPress={() => setEditModalVisible(false)}
              >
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
                <ThemedText variant="bodyMedium" style={styles.cancelButtonText}>
                  取消
                </ThemedText>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.submitButton]}
                onPress={handleSaveEdit}
                disabled={saving}
              >
                {saving ? (
                  <ActivityIndicator size="small" color="#000000" />
                ) : (
                  <ThemedText variant="bodyMedium" style={styles.submitButtonText}>
                    保存
                  </ThemedText>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </Screen>
  );
}
