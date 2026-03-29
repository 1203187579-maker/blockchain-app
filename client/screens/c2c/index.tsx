import React, { useMemo, useState, useCallback, useEffect } from 'react';
import { 
  ScrollView, 
  View, 
  TouchableOpacity, 
  RefreshControl,
  TextInput,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useFocusEffect } from 'expo-router';
import { FontAwesome6 } from '@expo/vector-icons';
import { Screen } from '@/components/Screen';
import { ThemedText } from '@/components/ThemedText';
import { useTheme } from '@/hooks/useTheme';
import { useAuth } from '@/contexts/AuthContext';
import { useSafeRouter } from '@/hooks/useSafeRouter';
import { c2cApi, type BuyOrder, type C2COrder } from '@/services/api';
import { createStyles } from './styles';

const STATUS_MAP: Record<string, { label: string; color: string }> = {
  pending_payment: { label: '待付款', color: '#F59E0B' },
  paid: { label: '已付款', color: '#22C55E' },
  completed: { label: '已完成', color: '#22C55E' },
  cancelled: { label: '已取消', color: '#EF4444' },
  appealing: { label: '申诉中', color: '#EF4444' },
};

export default function C2CScreen() {
  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const router = useSafeRouter();
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  
  const [activeTab, setActiveTab] = useState<'market' | 'my' | 'create'>('market');
  const [orderType, setOrderType] = useState<'small' | 'big'>('small');
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);
  
  // 数据
  const [buyOrders, setBuyOrders] = useState<BuyOrder[]>([]);
  const [myOrders, setMyOrders] = useState<C2COrder[]>([]);
  
  // 表单状态
  const [buyAmount, setBuyAmount] = useState('');
  const [buyPrice, setBuyPrice] = useState('7.25');
  const [submitting, setSubmitting] = useState(false);

  // 检查登录状态
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.replace('/login');
    }
  }, [authLoading, isAuthenticated]);

  const loadData = useCallback(async () => {
    if (!isAuthenticated) return;
    
    try {
      const [ordersResult, myResult] = await Promise.all([
        c2cApi.getBuyOrders(orderType),
        c2cApi.getMyOrders(),
      ]);

      if (ordersResult.success && ordersResult.data) {
        setBuyOrders(ordersResult.data.orders);
      }
      if (myResult.success && myResult.data) {
        setMyOrders(myResult.data.orders);
      }
    } catch (error) {
      console.error('Load data error:', error);
    } finally {
      setLoading(false);
    }
  }, [orderType, isAuthenticated]);

  useFocusEffect(
    useCallback(() => {
      setLoading(true);
      loadData();
    }, [loadData])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const handleSell = async (buyOrderId: string) => {
    Alert.alert(
      '确认出售',
      '确定要出售USDT给该买家吗？',
      [
        { text: '取消', style: 'cancel' },
        { 
          text: '确定', 
          onPress: async () => {
            try {
              const result = await c2cApi.sell(buyOrderId);
              if (result.success) {
                Alert.alert('成功', '订单已创建，请等待买家付款');
                loadData();
                setActiveTab('my');
              } else {
                Alert.alert('出售失败', result.error || '请稍后重试');
              }
            } catch (error: any) {
              Alert.alert('出售失败', error.message || '网络错误');
            }
          }
        }
      ]
    );
  };

  const handleRelease = async (orderId: string) => {
    Alert.alert(
      '放币确认',
      '确定要放币吗？此操作不可撤销。',
      [
        { text: '取消', style: 'cancel' },
        { 
          text: '确定放币', 
          onPress: async () => {
            try {
              const result = await c2cApi.release(orderId);
              if (result.success) {
                Alert.alert('成功', '已放币，交易完成');
                loadData();
              } else {
                Alert.alert('放币失败', result.error || '请稍后重试');
              }
            } catch (error: any) {
              Alert.alert('放币失败', error.message || '网络错误');
            }
          }
        }
      ]
    );
  };

  const handleCreateBuyOrder = async () => {
    if (!buyAmount || parseFloat(buyAmount) <= 0) {
      Alert.alert('错误', '请输入有效数量');
      return;
    }

    setSubmitting(true);
    try {
      const result = await c2cApi.createBuyOrder({
        amount: buyAmount,
        price: buyPrice,
        order_type: orderType,
      });

      if (result.success) {
        Alert.alert('成功', '买单发布成功！');
        setBuyAmount('');
        loadData();
        setActiveTab('market');
      } else {
        Alert.alert('发布失败', result.error || '请稍后重试');
      }
    } catch (error: any) {
      Alert.alert('发布失败', error.message || '网络错误');
    } finally {
      setSubmitting(false);
    }
  };

  // 显示加载状态
  if (authLoading || loading) {
    return (
      <Screen backgroundColor="#000000" statusBarStyle="light">
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#F59E0B" />
          <ThemedText variant="caption" color={theme.textMuted} style={{ marginTop: 16 }}>
            加载中...
          </ThemedText>
        </View>
      </Screen>
    );
  }

  // 未登录状态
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
          <ThemedText variant="h3" style={styles.headerTitle}>
            C2C交易
          </ThemedText>
        </View>

        {/* Tab Navigation */}
        <View style={styles.tabNav}>
          <TouchableOpacity 
            style={[styles.tabItem, activeTab === 'market' && styles.tabItemActive]}
            onPress={() => setActiveTab('market')}
          >
            <ThemedText 
              variant="smallMedium" 
              style={activeTab === 'market' ? styles.tabTextActive : styles.tabText}
            >
              市场挂单
            </ThemedText>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.tabItem, activeTab === 'my' && styles.tabItemActive]}
            onPress={() => setActiveTab('my')}
          >
            <ThemedText 
              variant="smallMedium" 
              style={activeTab === 'my' ? styles.tabTextActive : styles.tabText}
            >
              我的订单
            </ThemedText>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.tabItem, activeTab === 'create' && styles.tabItemActive]}
            onPress={() => setActiveTab('create')}
          >
            <ThemedText 
              variant="smallMedium" 
              style={activeTab === 'create' ? styles.tabTextActive : styles.tabText}
            >
              发布买单
            </ThemedText>
          </TouchableOpacity>
        </View>

        {activeTab === 'market' && (
          <>
            {/* Order Type Toggle */}
            <View style={styles.orderTypeToggle}>
              <TouchableOpacity 
                style={[styles.orderTypeBtn, orderType === 'small' && styles.orderTypeBtnActive]}
                onPress={() => setOrderType('small')}
              >
                <ThemedText 
                  variant="smallMedium" 
                  style={orderType === 'small' ? styles.orderTypeTextActive : styles.orderTypeText}
                >
                  小单区 {'<'}10,000
                </ThemedText>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.orderTypeBtn, orderType === 'big' && styles.orderTypeBtnActive]}
                onPress={() => setOrderType('big')}
              >
                <ThemedText 
                  variant="smallMedium" 
                  style={orderType === 'big' ? styles.orderTypeTextActive : styles.orderTypeText}
                >
                  大单区 ≥10,000
                </ThemedText>
              </TouchableOpacity>
            </View>

            {buyOrders.length > 0 ? buyOrders.map((order) => (
              <View key={order.id} style={styles.orderCard}>
                <View style={styles.orderHeader}>
                  <View style={styles.orderUser}>
                    <View style={styles.orderAvatar}>
                      <FontAwesome6 name="user" size={16} color="#F59E0B" />
                    </View>
                    <View>
                      <ThemedText variant="smallMedium" style={styles.orderUserName}>
                        买家
                      </ThemedText>
                      <ThemedText variant="caption" color={theme.textMuted}>
                        {new Date(order.created_at).toLocaleDateString()}
                      </ThemedText>
                    </View>
                  </View>
                </View>

                <View style={styles.orderInfo}>
                  <View style={styles.orderRow}>
                    <ThemedText variant="caption" style={styles.orderLabel}>
                      数量
                    </ThemedText>
                    <ThemedText variant="smallMedium" style={styles.orderValue}>
                      {order.amount} USDT
                    </ThemedText>
                  </View>
                  <View style={styles.orderRow}>
                    <ThemedText variant="caption" style={styles.orderLabel}>
                      单价
                    </ThemedText>
                    <ThemedText variant="smallMedium" style={styles.orderValue}>
                      ¥{order.price}
                    </ThemedText>
                  </View>
                  <View style={styles.orderRow}>
                    <ThemedText variant="caption" style={styles.orderLabel}>
                      总价
                    </ThemedText>
                    <ThemedText variant="smallMedium" style={styles.orderValueHighlight}>
                      ¥{order.total_price}
                    </ThemedText>
                  </View>
                </View>

                <View style={styles.orderActions}>
                  <TouchableOpacity 
                    style={styles.actionButton}
                    onPress={() => handleSell(order.id)}
                  >
                    <ThemedText variant="smallMedium" style={styles.actionButtonText}>
                      出售
                    </ThemedText>
                  </TouchableOpacity>
                </View>
              </View>
            )) : (
              <View style={styles.emptyState}>
                <FontAwesome6 name="receipt" size={40} color="#6B7280" />
                <ThemedText variant="small" style={styles.emptyText}>
                  暂无挂单
                </ThemedText>
              </View>
            )}
          </>
        )}

        {activeTab === 'my' && (
          <>
            {myOrders.length > 0 ? myOrders.map((order) => {
              const statusInfo = STATUS_MAP[order.status] || STATUS_MAP.completed;
              
              return (
                <View key={order.id} style={styles.orderCard}>
                  <View style={styles.orderHeader}>
                    <View style={styles.orderUser}>
                      <View style={styles.orderAvatar}>
                        <FontAwesome6 name="arrow-right-arrow-left" size={16} color="#F59E0B" />
                      </View>
                      <View>
                        <ThemedText variant="smallMedium" style={styles.orderUserName}>
                          交易订单
                        </ThemedText>
                        <ThemedText variant="caption" color={theme.textMuted}>
                          {order.amount} USDT
                        </ThemedText>
                      </View>
                    </View>
                    <View style={[styles.statusBadge, { backgroundColor: statusInfo.color + '20' }]}>
                      <ThemedText variant="captionMedium" style={{ color: statusInfo.color }}>
                        {statusInfo.label}
                      </ThemedText>
                    </View>
                  </View>

                  <View style={styles.orderInfo}>
                    <View style={styles.orderRow}>
                      <ThemedText variant="caption" style={styles.orderLabel}>
                        数量
                      </ThemedText>
                      <ThemedText variant="smallMedium" style={styles.orderValue}>
                        {order.amount} USDT
                      </ThemedText>
                    </View>
                    <View style={styles.orderRow}>
                      <ThemedText variant="caption" style={styles.orderLabel}>
                        单价
                      </ThemedText>
                      <ThemedText variant="smallMedium" style={styles.orderValue}>
                        ¥{order.price}
                      </ThemedText>
                    </View>
                  </View>

                  {order.status === 'paid' && (
                    <View style={styles.orderActions}>
                      <TouchableOpacity 
                        style={styles.actionButton}
                        onPress={() => handleRelease(order.id)}
                      >
                        <ThemedText variant="smallMedium" style={styles.actionButtonText}>
                          放币
                        </ThemedText>
                      </TouchableOpacity>
                    </View>
                  )}
                </View>
              );
            }) : (
              <View style={styles.emptyState}>
                <FontAwesome6 name="receipt" size={40} color="#6B7280" />
                <ThemedText variant="small" style={styles.emptyText}>
                  暂无订单
                </ThemedText>
              </View>
            )}
          </>
        )}

        {activeTab === 'create' && (
          <View style={styles.formCard}>
            <ThemedText variant="title" style={styles.formTitle}>
              发布买单
            </ThemedText>

            <View style={styles.inputGroup}>
              <ThemedText variant="caption" style={styles.inputLabel}>
                购买数量 (USDT)
              </ThemedText>
              <TextInput
                style={styles.input}
                value={buyAmount}
                onChangeText={setBuyAmount}
                placeholder="输入数量"
                placeholderTextColor="#6B7280"
                keyboardType="numeric"
              />
            </View>

            <View style={styles.inputGroup}>
              <ThemedText variant="caption" style={styles.inputLabel}>
                单价 (CNY)
              </ThemedText>
              <View style={styles.inputRow}>
                <TextInput
                  style={[styles.input, { flex: 1 }]}
                  value={buyPrice}
                  onChangeText={setBuyPrice}
                  placeholder="输入单价"
                  placeholderTextColor="#6B7280"
                  keyboardType="numeric"
                />
                <ThemedText variant="small" style={styles.suffixText}>
                  CNY/USDT
                </ThemedText>
              </View>
            </View>

            <View style={styles.priceInfo}>
              <View style={styles.priceRow}>
                <ThemedText variant="caption" style={styles.priceLabel}>
                  总金额
                </ThemedText>
                <ThemedText variant="smallMedium" style={styles.priceValue}>
                  ¥{((parseFloat(buyAmount) || 0) * (parseFloat(buyPrice) || 0)).toFixed(2)}
                </ThemedText>
              </View>
            </View>

            <TouchableOpacity 
              style={[styles.submitButton, submitting && styles.submitButtonDisabled]}
              onPress={handleCreateBuyOrder}
              disabled={submitting}
            >
              {submitting ? (
                <ActivityIndicator color="#000000" />
              ) : (
                <ThemedText variant="smallMedium" style={styles.submitButtonText}>
                  发布买单
                </ThemedText>
              )}
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </Screen>
  );
}
