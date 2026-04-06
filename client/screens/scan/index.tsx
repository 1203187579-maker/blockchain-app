import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  TouchableOpacity,
  Text,
  StyleSheet,
  ActivityIndicator,
  Dimensions,
} from 'react-native';
import { CameraView, CameraType, useCameraPermissions, BarcodeScanningResult } from 'expo-camera';
import { FontAwesome6 } from '@expo/vector-icons';
import { Screen } from '@/components/Screen';
import { ThemedText } from '@/components/ThemedText';
import { useSafeRouter } from '@/hooks/useSafeRouter';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getBaseUrl } from '@/services/api';
import { showAlert } from '@/utils/alert';

const { width } = Dimensions.get('window');
const SCAN_SIZE = width * 0.7;

export default function ScanScreen() {
  const router = useSafeRouter();
  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [facing, setFacing] = useState<CameraType>('back');

  // 扫描到条码的处理
  const handleBarCodeScanned = async (result: BarcodeScanningResult) => {
    if (scanned || processing) return;

    const { data } = result;
    console.log('[Scan] Scanned data:', data);

    setScanned(true);
    setProcessing(true);

    try {
      // 解析二维码数据
      // 支持格式：
      // 1. JSON格式: {"type":"user","userId":"xxx"}
      // 2. 好友码: FRIEND:xxx
      // 3. 钱包地址: 0x...
      // 4. 群组码: GROUP:xxx

      let type = '';
      let id = '';

      // 尝试解析JSON
      if (data.startsWith('{')) {
        try {
          const json = JSON.parse(data);
          type = json.type || 'user';
          id = json.userId || json.groupId || '';
        } catch {
          // 不是JSON，当作普通字符串处理
          id = data;
          type = 'user';
        }
      } else if (data.startsWith('FRIEND:')) {
        type = 'user';
        id = data.replace('FRIEND:', '');
      } else if (data.startsWith('GROUP:')) {
        type = 'group';
        id = data.replace('GROUP:', '');
      } else if (data.startsWith('0x')) {
        type = 'wallet';
        id = data;
      } else {
        // 默认当作好友码处理
        type = 'user';
        id = data;
      }

      if (type === 'group') {
        // 加入群组
        await handleJoinGroup(id);
      } else {
        // 添加好友
        await handleAddFriend(type === 'wallet' ? { walletAddress: id } : { friendCode: id });
      }
    } catch (error) {
      console.error('[Scan] Parse error:', error);
      showAlert('错误', '无法识别的二维码');
      setScanned(false);
    } finally {
      setProcessing(false);
    }
  };

  // 添加好友
  const handleAddFriend = async (body: { walletAddress?: string; friendCode?: string }) => {
    try {
      const token = await AsyncStorage.getItem('auth_token');
      const baseUrl = getBaseUrl();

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
        router.back();
      } else {
        showAlert('失败', data.message || '发送失败');
        setScanned(false);
      }
    } catch (error) {
      console.error('[Scan] Add friend error:', error);
      showAlert('错误', '添加好友失败');
      setScanned(false);
    }
  };

  // 加入群组
  const handleJoinGroup = async (groupId: string) => {
    try {
      const token = await AsyncStorage.getItem('auth_token');
      const baseUrl = getBaseUrl();

      const response = await fetch(`${baseUrl}/api/v1/plaza/groups/${groupId}/join`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
      });

      const data = await response.json();
      if (data.success) {
        showAlert('成功', '已加入群组');
        router.back();
      } else {
        showAlert('失败', data.message || '加入失败');
        setScanned(false);
      }
    } catch (error) {
      console.error('[Scan] Join group error:', error);
      showAlert('错误', '加入群组失败');
      setScanned(false);
    }
  };

  if (!permission) {
    return (
      <Screen backgroundColor="#000000" statusBarStyle="light">
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#F59E0B" />
        </View>
      </Screen>
    );
  }

  if (!permission.granted) {
    return (
      <Screen backgroundColor="#000000" statusBarStyle="light">
        <View style={styles.permissionContainer}>
          <FontAwesome6 name="camera" size={48} color="#F59E0B" />
          <ThemedText variant="h4" style={styles.permissionTitle}>
            需要相机权限
          </ThemedText>
          <ThemedText variant="body" style={styles.permissionText}>
            请允许访问相机以扫描二维码
          </ThemedText>
          <TouchableOpacity style={styles.permissionButton} onPress={requestPermission}>
            <ThemedText variant="bodyMedium" style={styles.permissionButtonText}>
              授权
            </ThemedText>
          </TouchableOpacity>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <ThemedText variant="body" style={styles.backButtonText}>
              返回
            </ThemedText>
          </TouchableOpacity>
        </View>
      </Screen>
    );
  }

  return (
    <Screen backgroundColor="#000000" statusBarStyle="light">
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity style={styles.headerBtn} onPress={() => router.back()}>
            <FontAwesome6 name="arrow-left" size={20} color="#FFFFFF" />
          </TouchableOpacity>
          <ThemedText variant="h4" style={styles.headerTitle}>
            扫一扫
          </ThemedText>
          <View style={styles.headerBtn} />
        </View>

        {/* Camera */}
        <CameraView
          style={styles.camera}
          facing={facing}
          onBarcodeScanned={scanned ? undefined : handleBarCodeScanned}
          barcodeScannerSettings={{
            barcodeTypes: ['qr'],
          }}
        >
          {/* 扫描框 */}
          <View style={styles.scanContainer}>
            <View style={styles.scanFrame}>
              {/* 四个角 */}
              <View style={[styles.corner, styles.topLeft]} />
              <View style={[styles.corner, styles.topRight]} />
              <View style={[styles.corner, styles.bottomLeft]} />
              <View style={[styles.corner, styles.bottomRight]} />
            </View>
            <ThemedText variant="small" style={styles.scanHint}>
              将二维码放入框内，即可自动扫描
            </ThemedText>
          </View>
        </CameraView>

        {/* 处理中 */}
        {processing && (
          <View style={styles.processingOverlay}>
            <ActivityIndicator size="large" color="#F59E0B" />
            <ThemedText variant="body" style={styles.processingText}>
              处理中...
            </ThemedText>
          </View>
        )}

        {/* 底部提示 */}
        <View style={styles.footer}>
          <ThemedText variant="caption" style={styles.footerText}>
            可扫描好友二维码、群二维码
          </ThemedText>
          <TouchableOpacity 
            style={styles.retryButton}
            onPress={() => setScanned(false)}
          >
            <ThemedText variant="small" style={styles.retryButtonText}>
              重新扫描
            </ThemedText>
          </TouchableOpacity>
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  permissionContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  permissionTitle: {
    color: '#FFFFFF',
    marginTop: 20,
  },
  permissionText: {
    color: '#9CA3AF',
    marginTop: 10,
    textAlign: 'center',
  },
  permissionButton: {
    backgroundColor: '#F59E0B',
    paddingHorizontal: 40,
    paddingVertical: 14,
    borderRadius: 24,
    marginTop: 30,
  },
  permissionButtonText: {
    color: '#000000',
    fontWeight: '600',
  },
  backButton: {
    marginTop: 16,
    paddingVertical: 10,
  },
  backButtonText: {
    color: '#6B7280',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
  },
  headerBtn: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    color: '#FFFFFF',
  },
  camera: {
    flex: 1,
  },
  scanContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scanFrame: {
    width: SCAN_SIZE,
    height: SCAN_SIZE,
    position: 'relative',
  },
  corner: {
    position: 'absolute',
    width: 30,
    height: 30,
    borderColor: '#F59E0B',
  },
  topLeft: {
    top: 0,
    left: 0,
    borderTopWidth: 3,
    borderLeftWidth: 3,
  },
  topRight: {
    top: 0,
    right: 0,
    borderTopWidth: 3,
    borderRightWidth: 3,
  },
  bottomLeft: {
    bottom: 0,
    left: 0,
    borderBottomWidth: 3,
    borderLeftWidth: 3,
  },
  bottomRight: {
    bottom: 0,
    right: 0,
    borderBottomWidth: 3,
    borderRightWidth: 3,
  },
  scanHint: {
    color: '#FFFFFF',
    marginTop: 20,
    textAlign: 'center',
  },
  processingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  processingText: {
    color: '#FFFFFF',
    marginTop: 16,
  },
  footer: {
    paddingVertical: 20,
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
  },
  footerText: {
    color: '#6B7280',
  },
  retryButton: {
    marginTop: 12,
    paddingVertical: 8,
    paddingHorizontal: 20,
  },
  retryButtonText: {
    color: '#F59E0B',
  },
});
