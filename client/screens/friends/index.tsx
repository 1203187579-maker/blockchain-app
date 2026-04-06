import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  View,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Modal,
  ActivityIndicator,
  RefreshControl,
  Alert,
  Platform,
} from 'react-native';
import { useFocusEffect } from 'expo-router';
import { FontAwesome6 } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import QRCode from 'react-native-qrcode-svg';
import { Screen } from '@/components/Screen';
import { ThemedText } from '@/components/ThemedText';
import { useTheme } from '@/hooks/useTheme';
import { useSafeRouter } from '@/hooks/useSafeRouter';
import { useAuth } from '@/contexts/AuthContext';
import { getBaseUrl } from '@/services/api';
import { createStyles } from './styles';
import { showAlert } from '@/utils/alert';

interface FriendRequest {
  id: string;
  userId: string;
  userName: string;
  status: 'pending' | 'accepted' | 'rejected';
  createdAt: string;
}

interface Friend {
  id: string;
  friendId: string;
  friendName: string;
  createdAt: string;
}

export default function FriendsScreen() {
  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const router = useSafeRouter();
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();

  const [activeTab, setActiveTab] = useState<'friends' | 'requests'>('friends');
  const [friends, setFriends] = useState<Friend[]>([]);
  const [requests, setRequests] = useState<FriendRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [addModalVisible, setAddModalVisible] = useState(false);
  const [qrcodeModalVisible, setQrcodeModalVisible] = useState(false);
  const [addMethod, setAddMethod] = useState<'id' | 'wallet'>('id');
  const [searchText, setSearchText] = useState('');
  const [adding, setAdding] = useState(false);
  const [myQrcodeData, setMyQrcodeData] = useState<any>(null);

  // 检查登录状态
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.replace('/login');
    }
  }, [authLoading, isAuthenticated]);

  const fetchData = useCallback(async () => {
    if (!isAuthenticated) return;

    try {
      const token = await AsyncStorage.getItem('auth_token');
      const baseUrl = getBaseUrl();

      // Fetch friends
      const friendsRes = await fetch(`${baseUrl}/api/v1/plaza/friends`, {
        headers: { 'Authorization': `Bearer ${token}` },
      });
      const friendsData = await friendsRes.json();

      // Fetch friend requests
      const requestsRes = await fetch(`${baseUrl}/api/v1/plaza/friends/requests`, {
        headers: { 'Authorization': `Bearer ${token}` },
      });
      const requestsData = await requestsRes.json();

      if (friendsData.success) {
        setFriends(friendsData.data || []);
      }
      if (requestsData.success) {
        setRequests(requestsData.data || []);
      }
    } catch (error) {
      console.error('Fetch data error:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [isAuthenticated]);

  useFocusEffect(
    useCallback(() => {
      fetchData();
    }, [fetchData])
  );

  const onRefresh = () => {
    setRefreshing(true);
    fetchData();
  };

  const handleAddFriend = async () => {
    if (!searchText.trim() || adding) return;

    setAdding(true);
    try {
      const token = await AsyncStorage.getItem('auth_token');
      const baseUrl = getBaseUrl();

      const body: any = {};
      if (addMethod === 'wallet') {
        body.walletAddress = searchText.trim();
      } else {
        body.friendCode = searchText.trim();
      }

      const response = await fetch(`${baseUrl}/api/v1/plaza/friends/request`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
      });

      const data = await response.json();
      if (data.success) {
        showAlert('成功', '好友请求已发送');
        setAddModalVisible(false);
        setSearchText('');
      } else {
        showAlert('失败', data.message || '发送失败');
      }
    } catch (error) {
      console.error('Add friend error:', error);
      showAlert('错误', '网络错误');
    } finally {
      setAdding(false);
    }
  };

  // 获取我的二维码数据
  const fetchMyQrcode = async () => {
    try {
      const token = await AsyncStorage.getItem('auth_token');
      const baseUrl = getBaseUrl();

      const response = await fetch(`${baseUrl}/api/v1/plaza/users/me/qrcode`, {
        headers: { 'Authorization': `Bearer ${token}` },
      });

      const data = await response.json();
      if (data.success) {
        setMyQrcodeData(data.data);
      }
    } catch (error) {
      console.error('Fetch qrcode error:', error);
    }
  };

  // 跳转到扫描页面
  const handleScanQrcode = () => {
    router.push('/scan');
  };

  // 显示我的二维码
  const handleShowQrcode = async () => {
    if (!myQrcodeData) {
      await fetchMyQrcode();
    }
    setQrcodeModalVisible(true);
  };

  const handleAcceptRequest = async (requestId: string) => {
    try {
      const token = await AsyncStorage.getItem('auth_token');
      const baseUrl = getBaseUrl();

      const response = await fetch(
        `${baseUrl}/api/v1/plaza/friends/requests/${requestId}/accept`,
        {
          method: 'POST',
          headers: { 'Authorization': `Bearer ${token}` },
        }
      );

      const data = await response.json();
      if (data.success) {
        fetchData();
      }
    } catch (error) {
      console.error('Accept request error:', error);
    }
  };

  const handleRejectRequest = async (requestId: string) => {
    try {
      const token = await AsyncStorage.getItem('auth_token');
      const baseUrl = getBaseUrl();

      const response = await fetch(
        `${baseUrl}/api/v1/plaza/friends/requests/${requestId}/reject`,
        {
          method: 'POST',
          headers: { 'Authorization': `Bearer ${token}` },
        }
      );

      const data = await response.json();
      if (data.success) {
        fetchData();
      }
    } catch (error) {
      console.error('Reject request error:', error);
    }
  };

  const getInitial = (name: string) => {
    return name?.charAt(0).toUpperCase() || '?';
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
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <FontAwesome6 name="arrow-left" size={20} color="#FFFFFF" />
        </TouchableOpacity>
        <ThemedText variant="h4" style={styles.headerTitle}>
          好友管理
        </ThemedText>
        <View style={styles.headerActions}>
          <TouchableOpacity style={styles.headerBtn} onPress={handleScanQrcode}>
            <FontAwesome6 name="camera" size={18} color="#FFFFFF" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.headerBtn} onPress={handleShowQrcode}>
            <FontAwesome6 name="qrcode" size={18} color="#FFFFFF" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Tabs */}
      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'friends' ? styles.activeTab : styles.inactiveTab]}
          onPress={() => setActiveTab('friends')}
        >
          <ThemedText
            variant="smallMedium"
            style={[styles.tabText, activeTab === 'friends' ? styles.activeTabText : styles.inactiveTabText]}
          >
            好友列表 ({friends.length})
          </ThemedText>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'requests' ? styles.activeTab : styles.inactiveTab]}
          onPress={() => setActiveTab('requests')}
        >
          <ThemedText
            variant="smallMedium"
            style={[styles.tabText, activeTab === 'requests' ? styles.activeTabText : styles.inactiveTabText]}
          >
            好友请求 ({requests.filter(r => r.status === 'pending').length})
          </ThemedText>
        </TouchableOpacity>
      </View>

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
        {activeTab === 'friends' ? (
          friends.length === 0 ? (
            <View style={styles.emptyContainer}>
              <View style={styles.emptyIcon}>
                <FontAwesome6 name="user-group" size={36} color="#F59E0B" />
              </View>
              <ThemedText variant="h4" style={styles.emptyTitle}>
                还没有好友
              </ThemedText>
              <ThemedText variant="small" style={styles.emptyText}>
                快去添加好友吧
              </ThemedText>
            </View>
          ) : (
            <View style={styles.friendList}>
              {friends.map((friend) => (
                <TouchableOpacity key={friend.id} style={styles.friendCard}>
                  <View style={styles.friendAvatar}>
                    <ThemedText style={styles.friendAvatarText}>
                      {getInitial(friend.friendName)}
                    </ThemedText>
                  </View>
                  <View style={styles.friendInfo}>
                    <ThemedText variant="bodyMedium" style={styles.friendName}>
                      {friend.friendName}
                    </ThemedText>
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          )
        ) : (
          requests.filter(r => r.status === 'pending').length === 0 ? (
            <View style={styles.emptyContainer}>
              <View style={styles.emptyIcon}>
                <FontAwesome6 name="bell" size={36} color="#F59E0B" />
              </View>
              <ThemedText variant="h4" style={styles.emptyTitle}>
                没有好友请求
              </ThemedText>
              <ThemedText variant="small" style={styles.emptyText}>
                新的好友请求会显示在这里
              </ThemedText>
            </View>
          ) : (
            <View style={styles.friendList}>
              {requests.filter(r => r.status === 'pending').map((request) => (
                <View key={request.id} style={styles.friendCard}>
                  <View style={styles.friendAvatar}>
                    <ThemedText style={styles.friendAvatarText}>
                      {getInitial(request.userName)}
                    </ThemedText>
                  </View>
                  <View style={styles.friendInfo}>
                    <ThemedText variant="bodyMedium" style={styles.friendName}>
                      {request.userName}
                    </ThemedText>
                  </View>
                  <View style={styles.actionButtons}>
                    <TouchableOpacity
                      style={[styles.actionButton, styles.acceptButton]}
                      onPress={() => handleAcceptRequest(request.id)}
                    >
                      <ThemedText variant="tiny" style={[styles.actionButtonText, styles.acceptText]}>
                        接受
                      </ThemedText>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.actionButton, styles.rejectButton]}
                      onPress={() => handleRejectRequest(request.id)}
                    >
                      <ThemedText variant="tiny" style={[styles.actionButtonText, styles.rejectText]}>
                        拒绝
                      </ThemedText>
                    </TouchableOpacity>
                  </View>
                </View>
              ))}
            </View>
          )
        )}

        {/* Add Friend Button */}
        <TouchableOpacity
          style={styles.addFriendButton}
          onPress={() => setAddModalVisible(true)}
        >
          <FontAwesome6 name="user-plus" size={18} color="#000000" />
          <ThemedText variant="bodyMedium" style={styles.addFriendButtonText}>
            添加好友
          </ThemedText>
        </TouchableOpacity>
      </ScrollView>

      {/* Add Friend Modal */}
      <Modal
        visible={addModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setAddModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <ThemedText variant="h4" style={styles.modalTitle}>添加好友</ThemedText>
              <TouchableOpacity
                style={styles.modalClose}
                onPress={() => setAddModalVisible(false)}
              >
                <FontAwesome6 name="xmark" size={16} color="#FFFFFF" />
              </TouchableOpacity>
            </View>

            <TextInput
              style={styles.input}
              placeholder="输入好友ID或手机号"
              placeholderTextColor="#6B7280"
              value={searchText}
              onChangeText={setSearchText}
            />

            <TouchableOpacity
              style={styles.submitButton}
              onPress={handleAddFriend}
              disabled={adding}
            >
              {adding ? (
                <ActivityIndicator size="small" color="#000000" />
              ) : (
                <ThemedText variant="bodyMedium" style={styles.submitButtonText}>
                  发送好友请求
                </ThemedText>
              )}
            </TouchableOpacity>

            {/* 分割线 */}
            <View style={styles.divider}>
              <View style={styles.dividerLine} />
              <ThemedText style={styles.dividerText}>或</ThemedText>
              <View style={styles.dividerLine} />
            </View>

            {/* 扫码添加 */}
            <TouchableOpacity
              style={styles.scanButton}
              onPress={handleScanQrcode}
            >
              <FontAwesome6 name="camera" size={20} color="#F59E0B" />
              <ThemedText style={styles.scanButtonText}>扫一扫添加好友</ThemedText>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* 我的二维码 Modal */}
      <Modal
        visible={qrcodeModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setQrcodeModalVisible(false)}
      >
        <TouchableOpacity 
          style={styles.qrModalOverlay}
          activeOpacity={1}
          onPress={() => setQrcodeModalVisible(false)}
        >
          <View style={styles.qrModalContent}>
            <View style={styles.qrModalHeader}>
              <ThemedText variant="h4" style={styles.qrModalTitle}>我的二维码</ThemedText>
              <TouchableOpacity onPress={() => setQrcodeModalVisible(false)}>
                <FontAwesome6 name="xmark" size={24} color="#FFFFFF" />
              </TouchableOpacity>
            </View>
            
            <View style={styles.qrModalBody}>
              {/* 用户信息 */}
              <View style={styles.qrUserInfo}>
                <View style={styles.qrAvatar}>
                  <ThemedText style={styles.qrAvatarText}>
                    {user?.username?.charAt(0).toUpperCase() || '?'}
                  </ThemedText>
                </View>
                <ThemedText variant="bodyMedium" style={styles.qrUserName}>
                  {user?.username || '用户'}
                </ThemedText>
                <ThemedText variant="caption" style={styles.qrUserCode}>
                  好友码: {myQrcodeData?.userId?.slice(0, 8) || '---'}
                </ThemedText>
              </View>

              {/* 二维码 */}
              <View style={styles.qrCodeContainer}>
                {myQrcodeData?.userId ? (
                  <QRCode
                    value={JSON.stringify({
                      type: 'user',
                      userId: myQrcodeData.userId,
                      name: myQrcodeData.nickname || user?.username,
                    })}
                    size={180}
                    color="#000000"
                    backgroundColor="#FFFFFF"
                  />
                ) : (
                  <ActivityIndicator size="large" color="#F59E0B" />
                )}
              </View>

              <ThemedText variant="small" style={styles.qrHint}>
                扫描二维码，添加我为好友
              </ThemedText>
            </View>
          </View>
        </TouchableOpacity>
      </Modal>
    </Screen>
  );
}
