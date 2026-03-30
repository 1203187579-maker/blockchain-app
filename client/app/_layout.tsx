import { useEffect } from 'react';
import { Platform, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { LogBox } from 'react-native';
import Toast from 'react-native-toast-message';
import { AuthProvider } from "@/contexts/AuthContext";
import { ColorSchemeProvider } from '@/hooks/useColorScheme';

LogBox.ignoreLogs([
  "TurboModuleRegistry.getEnforcing(...): 'RNMapsAirModule' could not be found",
]);

export default function RootLayout() {
  return (
    <AuthProvider>
      <ColorSchemeProvider>
        <GestureHandlerRootView style={{ flex: 1 }}>
          <StatusBar style="light" backgroundColor="#0A0A0F"></StatusBar>
          <Stack screenOptions={{
            animation: 'slide_from_right',
            gestureEnabled: true,
            gestureDirection: 'horizontal',
            headerShown: false,
            contentStyle: { backgroundColor: '#0A0A0F' },
          }}>
            <Stack.Screen name="(tabs)" />
            <Stack.Screen name="login" />
            <Stack.Screen name="education" />
            <Stack.Screen name="wallet" />
            <Stack.Screen name="wallet-receive" />
            <Stack.Screen name="wallet-send" />
            <Stack.Screen name="transactions" />
            <Stack.Screen name="kyc" />
          </Stack>
          {/* Toast 组件定位在顶部，不阻挡点击 */}
          <View style={{ position: 'absolute', top: 0, left: 0, right: 0, pointerEvents: 'none' }}>
            <Toast />
          </View>
        </GestureHandlerRootView>
      </ColorSchemeProvider>
    </AuthProvider>
  );
}
