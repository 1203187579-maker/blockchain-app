import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  View,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Modal,
  ActivityIndicator,
  Alert,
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
  const [loading, setLoading] = useState(true);
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [editName, setEditName] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [saving, setSaving] = useState(false);

  const groupId = params.groupId;

  const fetchData = useCallback(async () => {
    if (!groupId) return;

    try {
      const token = await AsyncStorage.getItem('auth_token');
      const baseUrl = process.env.EXPO_PUBLIC_BACKEND_BASE_URL;

      const response = await fetch(
        `${baseUrl}/api/v1/plaza/groups/${groupId}/settings`,
        {
          headers: { 'Authorization': `Bearer ${token}` },
        }
      );

      const data = await response.json();
      if (data.success) {
        setGroup(data.data?.group);
        setMembers(data.data?.members || []);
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

  const isOwner = group?.ownerId === user?.id;
  const isAdmin = members.find(m => m.userId === user?.id)?.role === 'admin';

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
