import React, { useMemo, useState, useCallback, useEffect } from 'react';
import { 
  ScrollView, 
  View, 
  TouchableOpacity, 
  RefreshControl,
  TextInput,
  ActivityIndicator,
  Alert,
  Modal,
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

type MainTab = 'buy' | 'completed';

export default function C2CScreen() {
  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const router = useSafeRouter();
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  
  // 主Tab: 新人区求购/大单区求购/已完成
  const [activeMainTab, setActiveMainTab] = useState<MainTab>('buy');
  
  // 分区选择: 新人区/大单区
  const [zoneType, setZoneType] = useState<'newbie' | 'big'>('newbie');
  
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);
  
  // 数据
  const [buyOrders, setBuyOrders] = useState<BuyOrder[]>([]);
  const [myOrders, setMyOrders] = useState<C2COrder[]>([]);
  
  // 发布求购弹窗
  const [showBuyModal, setShowBuyModal] = useState(false);
  const [buyAmount, setBuyAmount] = useState('');
  const [buyPrice, setBuyPrice] = useState('7.25');
  const [submitting, setSubmitting] = useState(false);
  
  // 出售弹窗
  const [showSellModal, setShowSellModal] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<BuyOrder | null>(null);

  // 检查登录状态
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.replace('/login');
    }
  }, [authLoading, isAuthenticated]);

  const loadData = useCallback(async () => {
    if (!isAuthenticated) return;
    
    try {
      const orderType = zoneType === 'newbie' ? 'small' : 'big';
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
  }, [zoneType, isAuthenticated]);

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

  const handleSell = async () => {
    if (!selectedOrder) return;
    
    try {
      setSubmitting(true);
      const result = await c2cApi.sell(selectedOrder.id);
      if (result.success) {
        Alert.alert('成功', '订单已创建，请等待买家付款');
        setShowSellModal(false);
        setSelectedOrder(null);
        loadData();
      } else {
        Alert.alert('出售失败', result.error || '请稍后重试');
      }
    } catch (error: any) {
      Alert.alert('出售失败', error.message || '网络错误');
    } finally {
      setSubmitting(false);
    }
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
        order_type: zoneType === 'newbie' ? 'small' : 'big',
      });

      if (result.success) {
        Alert.alert('成功', '买单发布成功！');
        setBuyAmount('');
        setShowBuyModal(false);
        loadData();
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
      <Screen backgroundColor="#0D0D0D" statusBarStyle="light">
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#F59E0B" />
          <ThemedText variant="caption" color="#6B7280" style={{ marginTop: 16 }}>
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

  // 渲染求购单列表
  const renderBuyOrders = () => {
    const filteredOrders = buyOrders.filter(order => {
      const amount = parseFloat(order.amount) || 0;
      if (zoneType === 'newbie') {
        return amount < 100;
      }
      return amount >= 100;
    });

    if (filteredOrders.length === 0) {
      return (
        <View style={styles.emptyContainer}>
          <View style={styles.emptyIcon}>
            <FontAwesome6 name="bag-shopping" size={32} color="#4B5563" />
          </View>
          <ThemedText variant="small" style={styles.emptyText}>
            暂无求购单
          </ThemedText>
        </View>
      );
    }

    return filteredOrders.map((order) => (
      <View key={order.id} style={styles.orderCard}>
        <View style={styles.orderHeader}>
          <View style={styles.userInfo}>
            <View style={styles.avatar}>
              <FontAwesome6 name="user" size={14} color="#F59E0B" />
            </View>
            <View>
              <ThemedText variant="smallMedium" style={styles.userName}>
                买家
              </ThemedText>
              <ThemedText variant="caption" style={styles.orderTime}>
                {new Date(order.created_at).toLocaleDateString()}
              </ThemedText>
            </View>
          </View>
          <ThemedText variant="smallMedium" style={styles.orderTotal}>
            ¥{order.total_price}
          </ThemedText>
        </View>

        <View style={styles.orderDivider} />

        <View style={styles.orderDetails}>
          <View style={styles.orderDetailRow}>
            <ThemedText variant="caption" style={styles.detailLabel}>数量</ThemedText>
            <ThemedText variant="small" style={styles.detailValue}>{order.amount} ARA</ThemedText>
          </View>
          <View style={styles.orderDetailRow}>
            <ThemedText variant="caption" style={styles.detailLabel}>单价</ThemedText>
            <ThemedText variant="small" style={styles.detailValue}>¥{order.price}</ThemedText>
          </View>
        </View>

        <TouchableOpacity 
          style={styles.sellButton}
          onPress={() => {
            setSelectedOrder(order);
            setShowSellModal(true);
          }}
        >
          <ThemedText variant="smallMedium" style={styles.sellButtonText}>
            出售
          </ThemedText>
        </TouchableOpacity>
      </View>
    ));
  };

  // 渲染已完成订单
  const renderCompletedOrders = () => {
    if (myOrders.length === 0) {
      return (
        <View style={styles.emptyContainer}>
          <View style={styles.emptyIcon}>
            <FontAwesome6 name="clipboard-list" size={32} color="#4B5563" />
          </View>
          <ThemedText variant="small" style={styles.emptyText}>
            暂无订单记录
          </ThemedText>
        </View>
      );
    }

    return myOrders.map((order) => {
      const statusInfo = STATUS_MAP[order.status] || STATUS_MAP.completed;
      
      return (
        <View key={order.id} style={styles.orderCard}>
          <View style={styles.orderHeader}>
            <View style={styles.userInfo}>
              <View style={styles.avatar}>
                <FontAwesome6 name="arrow-right-arrow-left" size={14} color="#F59E0B" />
              </View>
              <View>
                <ThemedText variant="smallMedium" style={styles.userName}>
                  交易订单
                </ThemedText>
                <ThemedText variant="caption" style={styles.orderTime}>
                  {order.amount} ARA
                </ThemedText>
              </View>
            </View>
            <View style={[styles.statusBadge, { backgroundColor: statusInfo.color + '20' }]}>
              <ThemedText variant="captionMedium" style={{ color: statusInfo.color }}>
                {statusInfo.label}
              </ThemedText>
            </View>
          </View>

          <View style={styles.orderDivider} />

          <View style={styles.orderDetails}>
            <View style={styles.orderDetailRow}>
              <ThemedText variant="caption" style={styles.detailLabel}>数量</ThemedText>
              <ThemedText variant="small" style={styles.detailValue}>{order.amount} ARA</ThemedText>
            </View>
            <View style={styles.orderDetailRow}>
              <ThemedText variant="caption" style={styles.detailLabel}>单价</ThemedText>
              <ThemedText variant="small" style={styles.detailValue}>¥{order.price}</ThemedText>
            </View>
          </View>

          {order.status === 'paid' && (
            <TouchableOpacity 
              style={styles.releaseButton}
              onPress={() => handleRelease(order.id)}
            >
              <ThemedText variant="smallMedium" style={styles.releaseButtonText}>
                放币
              </ThemedText>
            </TouchableOpacity>
          )}
        </View>
      );
    });
  };

  return (
    <Screen backgroundColor="#0D0D0D" statusBarStyle="light">
      <ScrollView 
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl 
            refreshing={refreshing} 
            onRefresh={onRefresh}
            tintColor="#F59E0B"
          />
        }
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <ThemedText variant="h2" style={styles.headerTitle}>
              C2C 交易
            </ThemedText>
            <ThemedText variant="caption" style={styles.headerSubtitle}>
              安全便捷的场外交易
            </ThemedText>
          </View>
          <TouchableOpacity style={styles.headerRight} onPress={() => setActiveMainTab('completed')}>
            <FontAwesome6 name="list" size={20} color="#FFFFFF" />
          </TouchableOpacity>
        </View>

        {/* Main Tabs */}
        <View style={styles.mainTabs}>
          <TouchableOpacity 
            style={[styles.mainTab, activeMainTab === 'buy' && styles.mainTabActive]}
            onPress={() => setActiveMainTab('buy')}
          >
            <ThemedText style={activeMainTab === 'buy' ? styles.mainTabTextActive : styles.mainTabText}>
              {zoneType === 'newbie' ? '新人区求购' : '大单区求购'}
            </ThemedText>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.mainTab, activeMainTab === 'completed' && styles.mainTabActive]}
            onPress={() => setActiveMainTab('completed')}
          >
            <ThemedText style={activeMainTab === 'completed' ? styles.mainTabTextActive : styles.mainTabText}>
              已完成
            </ThemedText>
          </TouchableOpacity>
        </View>

        {/* Action Buttons */}
        <View style={styles.actionButtons}>
          <TouchableOpacity 
            style={styles.buyButton}
            onPress={() => setShowBuyModal(true)}
          >
            <View style={styles.buyButtonIcon}>
              <FontAwesome6 name="cart-plus" size={24} color="#F59E0B" />
            </View>
            <ThemedText variant="smallMedium" style={styles.buyButtonTitle}>
              发布求购
            </ThemedText>
            <ThemedText variant="caption" style={styles.buyButtonDesc}>
              发布买单等待卖家
            </ThemedText>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.sellActionButton}
            onPress={() => {
              if (buyOrders.length > 0) {
                setSelectedOrder(buyOrders[0]);
                setShowSellModal(true);
              } else {
                Alert.alert('提示', '当前没有可出售的求购单');
              }
            }}
          >
            <View style={styles.sellButtonIcon}>
              <FontAwesome6 name="coins" size={24} color="#000000" />
            </View>
            <ThemedText variant="smallMedium" style={styles.sellButtonTitle}>
              出售 ARA
            </ThemedText>
            <ThemedText variant="caption" style={styles.sellButtonDesc}>
              自动匹配求购单
            </ThemedText>
          </TouchableOpacity>
        </View>

        {/* Zone Toggle (only show in buy tab) */}
        {activeMainTab === 'buy' && (
          <>
            <View style={styles.zoneToggle}>
              <TouchableOpacity 
                style={[styles.zoneBtn, zoneType === 'newbie' && styles.zoneBtnActive]}
                onPress={() => setZoneType('newbie')}
              >
                <ThemedText style={zoneType === 'newbie' ? styles.zoneTextActive : styles.zoneText}>
                  新人区
                </ThemedText>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.zoneBtn, zoneType === 'big' && styles.zoneBtnActive]}
                onPress={() => setZoneType('big')}
              >
                <ThemedText style={zoneType === 'big' ? styles.zoneTextActive : styles.zoneText}>
                  大单区
                </ThemedText>
              </TouchableOpacity>
            </View>

            {/* Zone Content */}
            <View style={styles.zoneContent}>
              <View style={styles.zoneHeader}>
                <ThemedText variant="title" style={styles.zoneTitle}>
                  {zoneType === 'newbie' ? '新人区' : '大单区'}
                </ThemedText>
                <ThemedText variant="caption" style={styles.zoneDesc}>
                  单笔 {zoneType === 'newbie' ? '< 100' : '≥ 100'} BERA
                </ThemedText>
              </View>
              
              {renderBuyOrders()}
            </View>
          </>
        )}

        {/* Completed Orders */}
        {activeMainTab === 'completed' && (
          <View style={styles.zoneContent}>
            <View style={styles.zoneHeader}>
              <ThemedText variant="title" style={styles.zoneTitle}>
                订单记录
              </ThemedText>
              <ThemedText variant="caption" style={styles.zoneDesc}>
                查看所有交易记录
              </ThemedText>
            </View>
            
            {renderCompletedOrders()}
          </View>
        )}
      </ScrollView>

      {/* 发布求购弹窗 */}
      <Modal
        visible={showBuyModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowBuyModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <ThemedText variant="title" style={styles.modalTitle}>发布求购</ThemedText>
              <TouchableOpacity onPress={() => setShowBuyModal(false)}>
                <FontAwesome6 name="xmark" size={20} color="#FFFFFF" />
              </TouchableOpacity>
            </View>

            <View style={styles.formGroup}>
              <ThemedText variant="caption" style={styles.formLabel}>购买数量 (ARA)</ThemedText>
              <TextInput
                style={styles.formInput}
                value={buyAmount}
                onChangeText={setBuyAmount}
                placeholder="输入数量"
                placeholderTextColor="#6B7280"
                keyboardType="numeric"
              />
            </View>

            <View style={styles.formGroup}>
              <ThemedText variant="caption" style={styles.formLabel}>单价 (CNY)</ThemedText>
              <View style={styles.inputWithSuffix}>
                <TextInput
                  style={styles.formInputFlex}
                  value={buyPrice}
                  onChangeText={setBuyPrice}
                  placeholder="输入单价"
                  placeholderTextColor="#6B7280"
                  keyboardType="numeric"
                />
                <ThemedText variant="small" style={styles.inputSuffix}>CNY/ARA</ThemedText>
              </View>
            </View>

            <View style={styles.totalInfo}>
              <ThemedText variant="caption" style={styles.totalLabel}>总金额</ThemedText>
              <ThemedText variant="title" style={styles.totalValue}>
                ¥{((parseFloat(buyAmount) || 0) * (parseFloat(buyPrice) || 0)).toFixed(2)}
              </ThemedText>
            </View>

            <TouchableOpacity 
              style={[styles.submitBtn, submitting && styles.submitBtnDisabled]}
              onPress={handleCreateBuyOrder}
              disabled={submitting}
            >
              {submitting ? (
                <ActivityIndicator color="#000000" />
              ) : (
                <ThemedText variant="smallMedium" style={styles.submitBtnText}>发布买单</ThemedText>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* 出售确认弹窗 */}
      <Modal
        visible={showSellModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowSellModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <ThemedText variant="title" style={styles.modalTitle}>确认出售</ThemedText>
              <TouchableOpacity onPress={() => setShowSellModal(false)}>
                <FontAwesome6 name="xmark" size={20} color="#FFFFFF" />
              </TouchableOpacity>
            </View>

            {selectedOrder && (
              <>
                <View style={styles.confirmInfo}>
                  <View style={styles.confirmRow}>
                    <ThemedText variant="caption" style={styles.confirmLabel}>数量</ThemedText>
                    <ThemedText variant="smallMedium" style={styles.confirmValue}>
                      {selectedOrder.amount} ARA
                    </ThemedText>
                  </View>
                  <View style={styles.confirmRow}>
                    <ThemedText variant="caption" style={styles.confirmLabel}>单价</ThemedText>
                    <ThemedText variant="smallMedium" style={styles.confirmValue}>
                      ¥{selectedOrder.price}
                    </ThemedText>
                  </View>
                  <View style={styles.confirmRow}>
                    <ThemedText variant="caption" style={styles.confirmLabel}>总金额</ThemedText>
                    <ThemedText variant="title" style={styles.confirmValueHighlight}>
                      ¥{selectedOrder.total_price}
                    </ThemedText>
                  </View>
                </View>

                <TouchableOpacity 
                  style={[styles.submitBtn, submitting && styles.submitBtnDisabled]}
                  onPress={handleSell}
                  disabled={submitting}
                >
                  {submitting ? (
                    <ActivityIndicator color="#000000" />
                  ) : (
                    <ThemedText variant="smallMedium" style={styles.submitBtnText}>确认出售</ThemedText>
                  )}
                </TouchableOpacity>
              </>
            )}
          </View>
        </View>
      </Modal>
    </Screen>
  );
}
