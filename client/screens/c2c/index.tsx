import React, { useMemo, useState } from 'react';
import { 
  ScrollView, 
  View, 
  TouchableOpacity, 
  RefreshControl,
  TextInput,
} from 'react-native';
import { FontAwesome6 } from '@expo/vector-icons';
import { Screen } from '@/components/Screen';
import { ThemedText } from '@/components/ThemedText';
import { ThemedView } from '@/components/ThemedView';
import { useTheme } from '@/hooks/useTheme';
import { createStyles } from './styles';

// 模拟数据
const MOCK_BUY_ORDERS = [
  { 
    id: '1', 
    user: { phone: '138****1234', nickname: '用户A' },
    amount: '100.00', 
    price: '7.25', 
    totalPrice: '725.00',
    type: 'small',
    createdAt: '10分钟前',
  },
  { 
    id: '2', 
    user: { phone: '139****5678', nickname: '用户B' },
    amount: '500.00', 
    price: '7.24', 
    totalPrice: '3620.00',
    type: 'small',
    createdAt: '25分钟前',
  },
  { 
    id: '3', 
    user: { phone: '137****9012', nickname: '用户C' },
    amount: '2000.00', 
    price: '7.23', 
    totalPrice: '14460.00',
    type: 'big',
    createdAt: '1小时前',
  },
];

const MY_ORDERS = [
  {
    id: 'o1',
    type: 'buy',
    amount: '100.00',
    price: '7.25',
    status: 'pending_payment',
    counterparty: '138****1234',
    createdAt: '5分钟前',
  },
  {
    id: 'o2',
    type: 'sell',
    amount: '50.00',
    price: '7.26',
    status: 'paid',
    counterparty: '139****5678',
    createdAt: '30分钟前',
  },
];

const STATUS_MAP: Record<string, { label: string; style: string }> = {
  pending_payment: { label: '待付款', style: 'statusPending' },
  paid: { label: '已付款', style: 'statusPaid' },
  completed: { label: '已完成', style: 'statusCompleted' },
  cancelled: { label: '已取消', style: 'statusCancelled' },
};

export default function C2CScreen() {
  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const [activeTab, setActiveTab] = useState<'market' | 'my' | 'create'>('market');
  const [orderType, setOrderType] = useState<'small' | 'big'>('small');
  const [refreshing, setRefreshing] = useState(false);
  
  // 表单状态
  const [buyAmount, setBuyAmount] = useState('');
  const [buyPrice, setBuyPrice] = useState('7.25');

  const onRefresh = () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 2000);
  };

  const filteredOrders = MOCK_BUY_ORDERS.filter(
    order => orderType === 'small' ? order.type === 'small' : order.type === 'big'
  );

  const renderMarketOrders = () => (
    <>
      {/* Order Type Toggle */}
      <View style={styles.orderTypeToggle}>
        <TouchableOpacity 
          style={[styles.orderTypeBtn, orderType === 'small' && styles.orderTypeBtnActive]}
          onPress={() => setOrderType('small')}
        >
          <ThemedText variant="smallMedium" color={orderType === 'small' ? '#00F0FF' : theme.textMuted}>
            小单区 {'<'}10,000
          </ThemedText>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.orderTypeBtn, orderType === 'big' && styles.orderTypeBtnActive]}
          onPress={() => setOrderType('big')}
        >
          <ThemedText variant="smallMedium" color={orderType === 'big' ? '#00F0FF' : theme.textMuted}>
            大单区 ≥10,000
          </ThemedText>
        </TouchableOpacity>
      </View>

      {/* Orders List */}
      {filteredOrders.map((order) => (
        <View key={order.id} style={styles.orderCard}>
          <View style={styles.orderHeader}>
            <View style={styles.orderUser}>
              <View style={styles.orderAvatar}>
                <FontAwesome6 name="user" size={16} color="#00F0FF" />
              </View>
              <View>
                <ThemedText variant="bodyMedium" color={theme.textPrimary}>
                  {order.user.nickname}
                </ThemedText>
                <ThemedText variant="caption" color={theme.textMuted}>
                  {order.user.phone}
                </ThemedText>
              </View>
            </View>
            <ThemedText variant="caption" color={theme.textMuted}>
              {order.createdAt}
            </ThemedText>
          </View>

          <View style={styles.orderInfo}>
            <View style={styles.orderRow}>
              <ThemedText variant="caption" color={theme.textMuted}>
                AMOUNT
              </ThemedText>
              <ThemedText variant="bodyMedium" color={theme.textPrimary}>
                {order.amount} USDT
              </ThemedText>
            </View>
            <View style={styles.orderRow}>
              <ThemedText variant="caption" color={theme.textMuted}>
                PRICE
              </ThemedText>
              <ThemedText variant="bodyMedium" color={theme.textPrimary}>
                ¥{order.price}
              </ThemedText>
            </View>
            <View style={styles.orderRow}>
              <ThemedText variant="caption" color={theme.textMuted}>
                TOTAL
              </ThemedText>
              <ThemedText variant="bodyMedium" color="#00F0FF">
                ¥{order.totalPrice}
              </ThemedText>
            </View>
          </View>

          <View style={styles.orderActions}>
            <TouchableOpacity style={styles.sellButton}>
              <ThemedText variant="smallMedium" color="#0A0A0F">
                出售
              </ThemedText>
            </TouchableOpacity>
          </View>
        </View>
      ))}
    </>
  );

  const renderMyOrders = () => (
    <>
      {MY_ORDERS.map((order) => {
        const statusInfo = STATUS_MAP[order.status] || STATUS_MAP.completed;
        return (
          <View key={order.id} style={styles.myOrderCard}>
            <View style={styles.orderHeader}>
              <View style={styles.orderUser}>
                <View style={styles.orderAvatar}>
                  <FontAwesome6 
                    name={order.type === 'buy' ? 'arrow-down' : 'arrow-up'} 
                    size={16} 
                    color="#00F0FF" 
                  />
                </View>
                <View>
                  <ThemedText variant="bodyMedium" color={theme.textPrimary}>
                    {order.type === 'buy' ? '买入' : '出售'} USDT
                  </ThemedText>
                  <ThemedText variant="caption" color={theme.textMuted}>
                    {order.counterparty}
                  </ThemedText>
                </View>
              </View>
              <View style={[styles.statusBadge, styles[statusInfo.style as keyof typeof styles]]}>
                <ThemedText 
                  variant="captionMedium" 
                  color={order.status === 'completed' ? '#00FF88' : order.status === 'cancelled' ? '#FF003C' : '#00F0FF'}
                >
                  {statusInfo.label}
                </ThemedText>
              </View>
            </View>

            <View style={styles.orderInfo}>
              <View style={styles.orderRow}>
                <ThemedText variant="caption" color={theme.textMuted}>
                  AMOUNT
                </ThemedText>
                <ThemedText variant="bodyMedium" color={theme.textPrimary}>
                  {order.amount} USDT
                </ThemedText>
              </View>
              <View style={styles.orderRow}>
                <ThemedText variant="caption" color={theme.textMuted}>
                  PRICE
                </ThemedText>
                <ThemedText variant="bodyMedium" color={theme.textPrimary}>
                  ¥{order.price}
                </ThemedText>
              </View>
            </View>

            {order.status === 'paid' && order.type === 'sell' && (
              <View style={styles.orderActions}>
                <TouchableOpacity style={styles.sellButton}>
                  <ThemedText variant="smallMedium" color="#0A0A0F">
                    放币
                  </ThemedText>
                </TouchableOpacity>
              </View>
            )}
          </View>
        );
      })}
    </>
  );

  const renderCreateOrder = () => (
    <View style={styles.formCard}>
      <ThemedText variant="h4" color={theme.textPrimary} style={styles.formTitle}>
        发布买单
      </ThemedText>

      <View style={styles.inputGroup}>
        <ThemedText variant="label" color={theme.textMuted} style={styles.inputLabel}>
          购买数量 (USDT)
        </ThemedText>
        <TextInput
          style={styles.input}
          value={buyAmount}
          onChangeText={setBuyAmount}
          placeholder="输入数量"
          placeholderTextColor="#555570"
          keyboardType="numeric"
        />
      </View>

      <View style={styles.inputGroup}>
        <ThemedText variant="label" color={theme.textMuted} style={styles.inputLabel}>
          单价 (CNY)
        </ThemedText>
        <View style={styles.inputRow}>
          <TextInput
            style={[styles.input, { flex: 1 }]}
            value={buyPrice}
            onChangeText={setBuyPrice}
            placeholder="输入单价"
            placeholderTextColor="#555570"
            keyboardType="numeric"
          />
          <ThemedText variant="body" color={theme.textSecondary} style={styles.inputSuffix}>
            CNY/USDT
          </ThemedText>
        </View>
      </View>

      <View style={styles.priceInfo}>
        <View style={styles.orderRow}>
          <ThemedText variant="caption" color={theme.textMuted}>
            总金额
          </ThemedText>
          <ThemedText variant="bodyMedium" color="#00F0FF">
            ¥{((parseFloat(buyAmount) || 0) * (parseFloat(buyPrice) || 0)).toFixed(2)}
          </ThemedText>
        </View>
        <View style={[styles.orderRow, { marginTop: 8 }]}>
          <ThemedText variant="caption" color={theme.textMuted}>
            手续费 (5%)
          </ThemedText>
          <ThemedText variant="caption" color={theme.textSecondary}>
            {((parseFloat(buyAmount) || 0) * 0.05).toFixed(4)} USDT
          </ThemedText>
        </View>
      </View>

      <TouchableOpacity style={styles.submitButton}>
        <ThemedText variant="smallMedium" color="#0A0A0F">
          发布买单
        </ThemedText>
      </TouchableOpacity>
    </View>
  );

  return (
    <Screen backgroundColor="#0A0A0F" statusBarStyle="light">
      <ScrollView 
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl 
            refreshing={refreshing} 
            onRefresh={onRefresh}
            tintColor="#00F0FF"
          />
        }
      >
        {/* Tab Navigation */}
        <View style={styles.tabNav}>
          <TouchableOpacity 
            style={[styles.tabItem, activeTab === 'market' && styles.tabItemActive]}
            onPress={() => setActiveTab('market')}
          >
            <ThemedText 
              variant="smallMedium" 
              color={activeTab === 'market' ? '#00F0FF' : theme.textMuted}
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
              color={activeTab === 'my' ? '#00F0FF' : theme.textMuted}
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
              color={activeTab === 'create' ? '#00F0FF' : theme.textMuted}
            >
              发布买单
            </ThemedText>
          </TouchableOpacity>
        </View>

        {/* Content */}
        {activeTab === 'market' && renderMarketOrders()}
        {activeTab === 'my' && renderMyOrders()}
        {activeTab === 'create' && renderCreateOrder()}
      </ScrollView>
    </Screen>
  );
}
