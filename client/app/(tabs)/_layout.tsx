import { Tabs } from 'expo-router';
import { Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FontAwesome6 } from '@expo/vector-icons';
import { useTheme } from '@/hooks/useTheme';

export default function TabLayout() {
  const { theme, isDark } = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <Tabs screenOptions={{
      headerShown: false,
      tabBarStyle: {
        backgroundColor: '#000000',
        borderTopWidth: 1,
        borderTopColor: 'rgba(255,255,255,0.1)',
        height: Platform.OS === 'web' ? 60 : 50 + insets.bottom,
        paddingBottom: Platform.OS === 'web' ? 0 : insets.bottom,
      },
      tabBarActiveTintColor: '#F59E0B',
      tabBarInactiveTintColor: '#6B7280',
      tabBarItemStyle: {
        height: Platform.OS === 'web' ? 60 : undefined,
      },
      tabBarLabelStyle: {
        fontSize: 10,
        fontWeight: '500',
      },
    }}>
      {/* 资产 - 隐藏 */}
      <Tabs.Screen
        name="index"
        options={{
          href: null,
        }}
      />
      {/* 行情 */}
      <Tabs.Screen
        name="market"
        options={{
          title: '行情',
          tabBarIcon: ({ color }) => (
            <FontAwesome6 name="chart-line" size={20} color={color} />
          ),
        }}
      />
      {/* 质押 */}
      <Tabs.Screen
        name="stake"
        options={{
          title: '质押',
          tabBarIcon: ({ color }) => (
            <FontAwesome6 name="leaf" size={20} color={color} />
          ),
        }}
      />
      {/* C2C */}
      <Tabs.Screen
        name="c2c"
        options={{
          title: 'C2C',
          tabBarIcon: ({ color }) => (
            <FontAwesome6 name="arrow-right-arrow-left" size={20} color={color} />
          ),
        }}
      />
      {/* ARA广场 */}
      <Tabs.Screen
        name="plaza"
        options={{
          title: 'ARA广场',
          tabBarIcon: ({ color }) => (
            <FontAwesome6 name="users" size={20} color={color} />
          ),
        }}
      />
      {/* 我的 */}
      <Tabs.Screen
        name="profile"
        options={{
          title: '我的',
          tabBarIcon: ({ color }) => (
            <FontAwesome6 name="user" size={20} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}
