import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { LogBox, View } from 'react-native';
import { AuthProvider } from "@/contexts/AuthContext";

LogBox.ignoreLogs([
  "TurboModuleRegistry.getEnforcing(...): 'RNMapsAirModule' could not be found",
]);

export default function RootLayout() {
  return (
    <AuthProvider>
      <View style={{ flex: 1, backgroundColor: '#0A0A0F' }}>
        <StatusBar style="light" backgroundColor="#0A0A0F" />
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
      </View>
    </AuthProvider>
  );
}
