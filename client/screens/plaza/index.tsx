import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  View,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Modal,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { useFocusEffect } from 'expo-router';
import { FontAwesome6 } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Screen } from '@/components/Screen';
import { ThemedText } from '@/components/ThemedText';
import { useTheme } from '@/hooks/useTheme';
import { useSafeRouter } from '@/hooks/useSafeRouter';
import { useAuth } from '@/contexts/AuthContext';
import { createStyles } from './styles';

interface Group {
  id: string;
  name: string;
  description: string;
  avatarUrl?: string;
  ownerId: string;
  ownerName?: string;
  memberCount: number;
  isJoined: boolean;
  createdAt: string;
}

export default function PlazaScreen() {
  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const router = useSafeRouter();
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();

  const [activeTab, setActiveTab] = useState<'all' | 'my'>('all');
  const [groups, setGroups] = useState<Group[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [createModalVisible, setCreateModalVisible] = useState(false);
  const [newGroupName, setNewGroupName] = useState('');
  const [newGroupDesc, setNewGroupDesc] = useState('');
  const [creating, setCreating] = useState(false);

  // 检查登录状态
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.replace('/login');
    }
  }, [authLoading, isAuthenticated]);

  const fetchGroups = useCallback(async () => {
    if (!isAuthenticated) return;

    try {
      const token = await AsyncStorage.getItem('auth_token');
      const baseUrl = process.env.EXPO_PUBLIC_BACKEND_BASE_URL;

      const endpoint = activeTab === 'my' ? 'my-groups' : 'groups';
      const response = await fetch(`${baseUrl}/api/v1/plaza/${endpoint}`, {
        headers: { 'Authorization': `Bearer ${token}` },
      });

      const data = await response.json();
      if (data.success) {
        let groupList = data.data || [];
        
        // 搜索过滤
        if (searchText.trim()) {
          const search = searchText.toLowerCase();
          groupList = groupList.filter((g: Group) => 
            g.name.toLowerCase().includes(search) ||
            g.description?.toLowerCase().includes(search)
          );
        }
        
        setGroups(groupList);
      }
    } catch (error) {
      console.error('Fetch groups error:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [isAuthenticated, activeTab, searchText]);

  useFocusEffect(
    useCallback(() => {
      fetchGroups();
    }, [fetchGroups])
  );

  const onRefresh = () => {
    setRefreshing(true);
    fetchGroups();
  };

  const handleJoinGroup = async (groupId: string) => {
    try {
      const token = await AsyncStorage.getItem('auth_token');
      const baseUrl = process.env.EXPO_PUBLIC_BACKEND_BASE_URL;

      const response = await fetch(`${baseUrl}/api/v1/plaza/groups/${groupId}/join`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      const data = await response.json();
      if (data.success) {
        fetchGroups();
      }
    } catch (error) {
      console.error('Join group error:', error);
    }
  };

  const handleCreateGroup = async () => {
    if (!newGroupName.trim()) {
      alert('请输入群组名称');
      return;
    }

    setCreating(true);
    try {
      const token = await AsyncStorage.getItem('auth_token');
      const baseUrl = process.env.EXPO_PUBLIC_BACKEND_BASE_URL;

      const response = await fetch(`${baseUrl}/api/v1/plaza/groups`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: newGroupName.trim(),
          description: newGroupDesc.trim(),
        }),
      });

      const data = await response.json();
      if (data.success) {
        setCreateModalVisible(false);
        setNewGroupName('');
        setNewGroupDesc('');
        setActiveTab('my');
        fetchGroups();
      } else {
        alert(data.message || '创建失败，请重试');
      }
    } catch (error) {
      console.error('Create group error:', error);
      alert('创建失败，请检查网络');
    } finally {
      setCreating(false);
    }
  };

  const getGroupInitial = (name: string) => {
    return name.charAt(0).toUpperCase();
  };

  if (authLoading || loading) {
    return (
      <Screen backgroundColor="#000000" statusBarStyle="light">
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#F59E0B" />
        </View>
      </Screen>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  return (
    <Screen backgroundColor="#000000" statusBarStyle="light">
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor="#F59E0B"
          />
        }
      >
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerTop}>
            <ThemedText variant="h2" style={styles.headerTitle}>
              ARA广场
            </ThemedText>
            <View style={styles.headerActions}>
              <TouchableOpacity
                style={styles.actionButton}
                onPress={() => router.push('/friends')}
              >
                <FontAwesome6 name="user-plus" size={18} color="#F59E0B" />
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.actionButton}
                onPress={() => setCreateModalVisible(true)}
              >
                <FontAwesome6 name="plus" size={18} color="#F59E0B" />
              </TouchableOpacity>
            </View>
          </View>

          {/* Search */}
          <View style={styles.searchContainer}>
            <FontAwesome6 name="magnifying-glass" size={16} color="#6B7280" />
            <TextInput
              style={styles.searchInput}
              placeholder="搜索群组..."
              placeholderTextColor="#6B7280"
              value={searchText}
              onChangeText={setSearchText}
            />
          </View>
        </View>

        {/* Tabs */}
        <View style={styles.tabContainer}>
          <TouchableOpacity
            style={[styles.tab, activeTab === 'all' ? styles.activeTab : styles.inactiveTab]}
            onPress={() => setActiveTab('all')}
          >
            <ThemedText
              variant="smallMedium"
              style={[styles.tabText, activeTab === 'all' ? styles.activeTabText : styles.inactiveTabText]}
            >
              全部群组
            </ThemedText>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tab, activeTab === 'my' ? styles.activeTab : styles.inactiveTab]}
            onPress={() => setActiveTab('my')}
          >
            <ThemedText
              variant="smallMedium"
              style={[styles.tabText, activeTab === 'my' ? styles.activeTabText : styles.inactiveTabText]}
            >
              我的群组
            </ThemedText>
          </TouchableOpacity>
        </View>

        {/* Group List */}
        {groups.length === 0 ? (
          <View style={styles.emptyContainer}>
            <View style={styles.emptyIcon}>
              <FontAwesome6 name="users" size={36} color="#F59E0B" />
            </View>
            <ThemedText variant="h4" style={styles.emptyTitle}>
              {activeTab === 'my' ? '还没有加入群组' : '暂无公开群组'}
            </ThemedText>
            <ThemedText variant="small" style={styles.emptyText}>
              {activeTab === 'my' 
                ? '快去创建或加入一个群组吧' 
                : '成为第一个创建群组的人'}
            </ThemedText>
          </View>
        ) : (
          <View style={styles.groupList}>
            {groups.map((group) => (
              <TouchableOpacity
                key={group.id}
                style={styles.groupCard}
                onPress={() => group.isJoined && router.push(`/chat/${group.id}`)}
              >
                <View style={styles.groupAvatar}>
                  {group.avatarUrl ? (
                    <ThemedText>🖼️</ThemedText>
                  ) : (
                    <ThemedText style={styles.groupAvatarText}>
                      {getGroupInitial(group.name)}
                    </ThemedText>
                  )}
                </View>
                <View style={styles.groupInfo}>
                  <ThemedText variant="bodyMedium" style={styles.groupName}>
                    {group.name}
                  </ThemedText>
                  <ThemedText variant="small" style={styles.groupDesc}>
                    {group.description || '暂无简介'}
                  </ThemedText>
                </View>
                <View style={styles.groupMeta}>
                  <ThemedText variant="caption" style={styles.memberCount}>
                    {group.memberCount} 人
                  </ThemedText>
                  {group.isJoined ? (
                    <View style={styles.joinedBadge}>
                      <ThemedText variant="tiny" style={styles.joinedText}>已加入</ThemedText>
                    </View>
                  ) : (
                    <TouchableOpacity
                      style={styles.joinButton}
                      onPress={() => handleJoinGroup(group.id)}
                    >
                      <ThemedText variant="tiny" style={styles.joinButtonText}>加入</ThemedText>
                    </TouchableOpacity>
                  )}
                </View>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* Create Group Button */}
        <TouchableOpacity
          style={styles.createButton}
          onPress={() => setCreateModalVisible(true)}
        >
          <FontAwesome6 name="plus" size={18} color="#000000" />
          <ThemedText variant="bodyMedium" style={styles.createButtonText}>
            创建群组
          </ThemedText>
        </TouchableOpacity>
      </ScrollView>

      {/* Create Group Modal */}
      <Modal
        visible={createModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setCreateModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <ThemedText variant="h4" style={styles.modalTitle}>创建群组</ThemedText>
              <TouchableOpacity
                style={styles.modalClose}
                onPress={() => setCreateModalVisible(false)}
              >
                <FontAwesome6 name="xmark" size={16} color="#FFFFFF" />
              </TouchableOpacity>
            </View>

            <TextInput
              style={styles.input}
              placeholder="群组名称"
              placeholderTextColor="#6B7280"
              value={newGroupName}
              onChangeText={setNewGroupName}
              maxLength={50}
            />

            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="群组简介（选填）"
              placeholderTextColor="#6B7280"
              value={newGroupDesc}
              onChangeText={setNewGroupDesc}
              multiline
              maxLength={200}
            />

            <TouchableOpacity
              style={styles.submitButton}
              onPress={handleCreateGroup}
              disabled={creating}
              activeOpacity={0.7}
            >
              {creating ? (
                <ActivityIndicator size="small" color="#000000" />
              ) : (
                <ThemedText variant="bodyMedium" style={styles.submitButtonText}>
                  创建
                </ThemedText>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </Screen>
  );
}
