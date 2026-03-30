import React, { useMemo } from 'react';
import { View, TouchableOpacity } from 'react-native';
import { FontAwesome6 } from '@expo/vector-icons';
import { Screen } from '@/components/Screen';
import { ThemedText } from '@/components/ThemedText';
import { useTheme } from '@/hooks/useTheme';
import { Spacing, BorderRadius } from '@/constants/theme';
import { alert } from '@/utils/alert';

export default function KYCScreen() {
  const { theme } = useTheme();

  const handleStartKYC = () => {
    alert('KYC认证', '即将开始人脸识别验证');
  };

  return (
    <Screen backgroundColor="#0A0A0F" statusBarStyle="light">
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 }}>
        <View style={{
          width: 100,
          height: 100,
          borderRadius: 50,
          backgroundColor: 'rgba(0,240,255,0.1)',
          justifyContent: 'center',
          alignItems: 'center',
          marginBottom: 24,
        }}>
          <FontAwesome6 name="shield-halved" size={40} color="#00F0FF" />
        </View>
        
        <ThemedText variant="h3" color={theme.textPrimary} style={{ marginBottom: 12, textAlign: 'center' }}>
          KYC 人脸认证
        </ThemedText>
        
        <ThemedText variant="body" color={theme.textMuted} style={{ marginBottom: 32, textAlign: 'center', paddingHorizontal: 24 }}>
          完成人脸认证后，您将获得 10 PLATFORM 代币奖励
        </ThemedText>

        <View style={{
          backgroundColor: '#12121A',
          borderRadius: BorderRadius.md,
          borderWidth: 1,
          borderColor: 'rgba(0,240,255,0.15)',
          padding: 20,
          width: '100%',
          maxWidth: 320,
          marginBottom: 32,
        }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12 }}>
            <FontAwesome6 name="circle-check" size={16} color="#00FF88" />
            <ThemedText variant="small" color={theme.textSecondary} style={{ marginLeft: 8 }}>
              实时活体检测
            </ThemedText>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12 }}>
            <FontAwesome6 name="circle-check" size={16} color="#00FF88" />
            <ThemedText variant="small" color={theme.textSecondary} style={{ marginLeft: 8 }}>
              数据加密传输
            </ThemedText>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <FontAwesome6 name="circle-check" size={16} color="#00FF88" />
            <ThemedText variant="small" color={theme.textSecondary} style={{ marginLeft: 8 }}>
              防重复认证
            </ThemedText>
          </View>
        </View>

        <TouchableOpacity 
          style={{
            backgroundColor: '#00F0FF',
            paddingVertical: 16,
            paddingHorizontal: 48,
            borderRadius: BorderRadius.sm,
          }}
          onPress={handleStartKYC}
        >
          <ThemedText variant="smallMedium" color="#0A0A0F">
            开始认证
          </ThemedText>
        </TouchableOpacity>
      </View>
    </Screen>
  );
}
