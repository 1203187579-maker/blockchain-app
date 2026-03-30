import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
  Image,
  Platform,
} from 'react-native';
import { CameraView, CameraType, useCameraPermissions } from 'expo-camera';
import { useSafeRouter } from '@/hooks/useSafeRouter';
import { useAuth } from '@/contexts/AuthContext';
import { Screen } from '@/components/Screen';
import { ThemedText } from '@/components/ThemedText';
import { FontAwesome6 } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';

// 动态获取后端URL
const getBaseUrl = () => {
  if (process.env.EXPO_PUBLIC_BACKEND_BASE_URL) {
    return process.env.EXPO_PUBLIC_BACKEND_BASE_URL;
  }
  if (Platform.OS === 'web' && typeof window !== 'undefined') {
    return window.location.origin;
  }
  return 'http://localhost:9091';
};

// 活体检测动作
const LIVENESS_ACTIONS = [
  { key: 'blink', label: '请眨眼', icon: 'eye', duration: 3000 },
  { key: 'open_mouth', label: '请张嘴', icon: 'face-smile', duration: 3000 },
  { key: 'shake_head', label: '请摇头', icon: 'arrows-left-right', duration: 3000 },
];

type KYCStep = 'intro' | 'liveness' | 'capture' | 'submitting' | 'result';

interface KYCStatus {
  status: 'none' | 'pending' | 'approved' | 'rejected';
  reject_reason?: string;
  submitted_at?: string;
}

export default function KYCScreen() {
  const router = useSafeRouter();
  const { user, refreshUser } = useAuth();
  const [permission, requestPermission] = useCameraPermissions();
  const [step, setStep] = useState<KYCStep>('intro');
  const [kycStatus, setKycStatus] = useState<KYCStatus>({ status: 'none' });
  const [loading, setLoading] = useState(true);
  
  // 活体检测状态
  const [currentActionIndex, setCurrentActionIndex] = useState(0);
  const [countdown, setCountdown] = useState(3);
  const [actionCompleted, setActionCompleted] = useState<boolean[]>([]);
  const [capturedPhoto, setCapturedPhoto] = useState<string | null>(null);
  const [capturedBase64, setCapturedBase64] = useState<string | null>(null);
  const cameraRef = useRef<any>(null);

  // 获取KYC状态
  useEffect(() => {
    fetchKYCStatus();
  }, []);

  // 检查用户是否已通过KYC - 已通过的直接拒绝重新提交
  useEffect(() => {
    if (user?.is_kyc_verified && kycStatus.status !== 'approved') {
      setKycStatus({ status: 'approved' });
      setStep('result');
    }
  }, [user?.is_kyc_verified]);

  const fetchKYCStatus = async () => {
    // 如果用户已通过KYC，不需要再查询，直接显示已认证状态
    if (user?.is_kyc_verified) {
      setKycStatus({ status: 'approved' });
      setStep('result');
      setLoading(false);
      return;
    }
    
    try {
      const token = await AsyncStorage.getItem('auth_token');
      const baseUrl = getBaseUrl();
      
      const response = await fetch(`${baseUrl}/api/v1/kyc/status`, {
        headers: { 'Authorization': `Bearer ${token}` },
      });
      
      const data = await response.json();
      if (data.success && data.data) {
        setKycStatus({
          status: data.data.status || 'none',
          reject_reason: data.data.reject_reason,
          submitted_at: data.data.submitted_at,
        });
        
        // 如果已通过或审核中，直接显示结果
        if (data.data.status === 'approved' || data.data.status === 'pending') {
          setStep('result');
        }
      }
    } catch (error) {
      console.error('Fetch KYC status error:', error);
    } finally {
      setLoading(false);
    }
  };

  // 活体检测自动倒计时
  useEffect(() => {
    if (step !== 'liveness') return;
    
    const currentAction = LIVENESS_ACTIONS[currentActionIndex];
    if (!currentAction) return;
    
    let countdownValue = Math.ceil(currentAction.duration / 1000);
    setCountdown(countdownValue);
    
    const timer = setInterval(() => {
      countdownValue -= 1;
      setCountdown(countdownValue);
      
      if (countdownValue <= 0) {
        clearInterval(timer);
        // 标记当前动作完成
        setActionCompleted(prev => {
          const newCompleted = [...prev];
          newCompleted[currentActionIndex] = true;
          return newCompleted;
        });
        
        // 延迟后进入下一步
        setTimeout(() => {
          if (currentActionIndex < LIVENESS_ACTIONS.length - 1) {
            setCurrentActionIndex(currentActionIndex + 1);
          } else {
            setStep('capture');
          }
        }, 500);
      }
    }, 1000);
    
    return () => clearInterval(timer);
  }, [step, currentActionIndex]);

  // 开始活体检测
  const startLiveness = async () => {
    if (!permission?.granted) {
      const result = await requestPermission();
      if (!result.granted) {
        Alert.alert('权限 needed', '需要相机权限才能进行人脸识别');
        return;
      }
    }
    setStep('liveness');
    setCurrentActionIndex(0);
    setActionCompleted(new Array(LIVENESS_ACTIONS.length).fill(false));
  };

  // 拍照
  const takePhoto = async () => {
    if (!cameraRef.current) {
      console.log('cameraRef.current is null');
      return;
    }

    try {
      const photo = await cameraRef.current.takePictureAsync({
        quality: 0.5,
        base64: true,
      });
      
      console.log('Photo taken:', {
        uri: photo.uri ? photo.uri.substring(0, 50) : 'none',
        base64: photo.base64 ? `${photo.base64.length} chars` : 'none',
        width: photo.width,
        height: photo.height
      });
      
      setCapturedPhoto(photo.uri);
      
      // Web端 uri 已经是完整的 data URI
      if (photo.uri && photo.uri.startsWith('data:image')) {
        setCapturedBase64(photo.uri);
        console.log('Using data URI from photo.uri');
      } else if (photo.base64) {
        // 移动端需要拼接前缀
        setCapturedBase64(`data:image/jpeg;base64,${photo.base64}`);
        console.log('Using base64 with prefix');
      } else {
        console.log('No image data available');
        setCapturedBase64(null);
      }
    } catch (error) {
      console.error('Take photo error:', error);
      Alert.alert('错误', '拍照失败，请重试');
    }
  };

  // 重拍
  const retakePhoto = () => {
    setCapturedPhoto(null);
    setCapturedBase64(null);
  };

  // 提交审核
  const submitKYC = async () => {
    console.log('=== submitKYC called ===');
    console.log('capturedPhoto:', capturedPhoto ? 'exists' : 'NULL');
    console.log('capturedBase64:', capturedBase64 ? `${capturedBase64.length} chars` : 'NULL');
    
    if (!capturedBase64) {
      Alert.alert('错误', '照片数据丢失，请重新拍摄');
      setCapturedPhoto(null);
      setStep('capture');
      return;
    }

    // 显示加载状态
    setStep('submitting');

    try {
      const token = await AsyncStorage.getItem('auth_token');
      const baseUrl = getBaseUrl();
      
      console.log('Submitting to:', `${baseUrl}/api/v1/kyc/submit`);
      console.log('Token from AsyncStorage:', token ? `${token.substring(0, 20)}...` : 'NULL');

      if (!token) {
        Alert.alert('错误', '请先登录');
        router.replace('/login');
        return;
      }

      // 添加超时控制
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 30000); // 30秒超时

      try {
        const apiResponse = await fetch(`${baseUrl}/api/v1/kyc/submit`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`,
          },
          body: JSON.stringify({
            face_image: capturedBase64,
            liveness_actions: LIVENESS_ACTIONS.map(a => a.key),
          }),
          signal: controller.signal,
        });

        clearTimeout(timeoutId);
        const data = await apiResponse.json();
        console.log('=== Response ===');
        console.log('status:', apiResponse.status);
        console.log('success:', data.success);
        console.log('message:', data.message);
        console.log('data:', data.data);

        if (data.success) {
          // 更新用户信息
          refreshUser?.();
          
          // 根据是否自动审核通过显示不同提示
          const message = data.data?.auto_approved 
            ? '恭喜！您的KYC认证已通过！' 
            : '您的KYC申请已提交，请等待审核';
          
          if (Platform.OS === 'web') {
            window.alert(message);
            router.back();
          } else {
            Alert.alert('提交成功', message, [
              { text: '确定', onPress: () => router.back() }
            ]);
          }
        } else {
          // 检查是否是人脸重复错误
          const isFaceDuplicate = data.message && (
            data.message.includes('人脸') || 
            data.message.includes('认证') ||
            data.message.includes('账号')
          );
          
          // Token无效或其他错误
          if (data.message === '无效的 token' || data.message === '未授权访问') {
            if (Platform.OS === 'web') {
              window.alert('登录已过期，请重新登录');
              router.replace('/login');
            } else {
              Alert.alert('登录已过期', '请重新登录', [
                { text: '确定', onPress: () => router.replace('/login') }
              ]);
            }
          } else if (isFaceDuplicate) {
            // 人脸重复错误，显示提示后返回主页
            if (Platform.OS === 'web') {
              window.alert(data.message);
              router.back();
            } else {
              Alert.alert('认证失败', data.message, [
                { text: '确定', onPress: () => router.back() }
              ]);
            }
          } else {
            // 其他错误，返回拍照页面重试
            if (Platform.OS === 'web') {
              window.alert(data.message || '提交失败，请稍后重试');
            } else {
              Alert.alert('提交失败', data.message || '请稍后重试');
            }
            setStep('capture');
          }
        }
      } catch (fetchError: any) {
        clearTimeout(timeoutId);
        if (fetchError.name === 'AbortError') {
          if (Platform.OS === 'web') {
            window.alert('请求超时，服务器响应时间过长，请重试');
          } else {
            Alert.alert('请求超时', '服务器响应时间过长，请重试');
          }
        } else {
          console.error('Fetch error:', fetchError);
          if (Platform.OS === 'web') {
            window.alert('网络错误：' + (fetchError.message || '请检查网络连接'));
          } else {
            Alert.alert('网络错误', fetchError.message || '请检查网络连接');
          }
        }
        setStep('capture'); // 确保返回拍照页面
      }
    } catch (error) {
      console.error('Submit KYC error:', error);
      if (Platform.OS === 'web') {
        window.alert('网络错误，请重试');
      } else {
        Alert.alert('错误', '网络错误，请重试');
      }
      setStep('capture');
    }
  };

  // 渲染介绍页
  const renderIntro = () => (
    <View style={styles.container}>
      <View style={styles.introContent}>
        <View style={styles.iconWrap}>
          <FontAwesome6 name="shield-halved" size={48} color="#F59E0B" />
        </View>
        
        <ThemedText variant="h2" style={styles.introTitle}>KYC身份认证</ThemedText>
        <Text style={styles.introDesc}>
          完成人脸识别认证，解锁更多功能权限
        </Text>

        <View style={styles.stepsList}>
          <View style={styles.stepItem}>
            <View style={styles.stepIcon}>
              <FontAwesome6 name="camera" size={20} color="#F59E0B" />
            </View>
            <View style={styles.stepText}>
              <Text style={styles.stepTitle}>活体检测</Text>
              <Text style={styles.stepDesc}>按照提示完成动作</Text>
            </View>
          </View>
          
          <View style={styles.stepItem}>
            <View style={styles.stepIcon}>
              <FontAwesome6 name="face-smile" size={20} color="#F59E0B" />
            </View>
            <View style={styles.stepText}>
              <Text style={styles.stepTitle}>人脸采集</Text>
              <Text style={styles.stepDesc}>拍摄清晰人脸照片</Text>
            </View>
          </View>
          
          <View style={styles.stepItem}>
            <View style={styles.stepIcon}>
              <FontAwesome6 name="clock" size={20} color="#F59E0B" />
            </View>
            <View style={styles.stepText}>
              <Text style={styles.stepTitle}>等待审核</Text>
              <Text style={styles.stepDesc}>人工审核通过后生效</Text>
            </View>
          </View>
        </View>

        {kycStatus.status === 'rejected' && (
          <View style={styles.rejectNotice}>
            <FontAwesome6 name="triangle-exclamation" size={16} color="#EF4444" />
            <Text style={styles.rejectText}>
              上次认证被拒绝：{kycStatus.reject_reason || '审核未通过'}
            </Text>
          </View>
        )}
      </View>

      <TouchableOpacity style={styles.startButton} onPress={startLiveness}>
        <Text style={styles.startButtonText}>开始认证</Text>
      </TouchableOpacity>
    </View>
  );

  // 渲染活体检测
  const renderLiveness = () => {
    const currentAction = LIVENESS_ACTIONS[currentActionIndex];
    
    return (
      <View style={styles.cameraContainer}>
        <CameraView
          ref={cameraRef}
          style={styles.camera}
          facing="front"
        />
        
        {/* 遮罩 */}
        <View style={styles.overlay}>
          <View style={styles.faceGuide} />
        </View>

        {/* 顶部提示 */}
        <View style={styles.livenessHeader}>
          <TouchableOpacity onPress={() => setStep('intro')}>
            <FontAwesome6 name="arrow-left" size={24} color="#FFFFFF" />
          </TouchableOpacity>
          <Text style={styles.livenessTitle}>活体检测</Text>
          <View style={{ width: 24 }} />
        </View>

        {/* 动作提示 */}
        <View style={styles.actionPrompt}>
          <View style={styles.actionIcon}>
            <FontAwesome6 name={currentAction.icon as any} size={32} color="#F59E0B" />
          </View>
          <Text style={styles.actionText}>{currentAction.label}</Text>
          
          {/* 倒计时 */}
          <View style={styles.countdownCircle}>
            <Text style={styles.countdownText}>{countdown}</Text>
          </View>
          
          {/* 进度指示 */}
          <View style={styles.progressDots}>
            {LIVENESS_ACTIONS.map((_, index) => (
              <View
                key={index}
                style={[
                  styles.dot,
                  actionCompleted[index] && styles.dotCompleted,
                  index === currentActionIndex && styles.dotActive,
                ]}
              />
            ))}
          </View>
        </View>
      </View>
    );
  };

  // 渲染拍照
  const renderCapture = () => (
    <View style={styles.cameraContainer}>
      {capturedPhoto ? (
        <>
          <Image source={{ uri: capturedPhoto }} style={styles.camera} />
          
          <View style={styles.captureHeader}>
            <TouchableOpacity onPress={retakePhoto}>
              <FontAwesome6 name="arrow-left" size={24} color="#FFFFFF" />
            </TouchableOpacity>
            <Text style={styles.captureTitle}>确认照片</Text>
            <View style={{ width: 24 }} />
          </View>

          <View style={styles.captureActions}>
            <TouchableOpacity style={styles.retakeButton} onPress={retakePhoto}>
              <FontAwesome6 name="rotate-left" size={20} color="#FFFFFF" />
              <Text style={styles.retakeText}>重拍</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.submitButton} 
              onPress={() => {
                console.log('Submit button pressed');
                submitKYC();
              }}
            >
              <FontAwesome6 name="check" size={20} color="#000000" />
              <Text style={styles.submitText}>提交审核</Text>
            </TouchableOpacity>
          </View>
        </>
      ) : (
        <>
          <CameraView
            ref={cameraRef}
            style={styles.camera}
            facing="front"
          />
          
          <View style={styles.overlay}>
            <View style={styles.faceGuide} />
          </View>

          <View style={styles.captureHeader}>
            <TouchableOpacity onPress={() => setStep('liveness')}>
              <FontAwesome6 name="arrow-left" size={24} color="#FFFFFF" />
            </TouchableOpacity>
            <Text style={styles.captureTitle}>人脸采集</Text>
            <View style={{ width: 24 }} />
          </View>

          <View style={styles.capturePrompt}>
            <Text style={styles.capturePromptText}>请保持人脸在框内，光线充足</Text>
          </View>

          <TouchableOpacity style={styles.captureButton} onPress={takePhoto}>
            <View style={styles.captureButtonInner} />
          </TouchableOpacity>
        </>
      )}
    </View>
  );

  // 渲染提交中
  const renderSubmitting = () => (
    <View style={styles.container}>
      <ActivityIndicator size="large" color="#F59E0B" />
      <Text style={styles.submittingText}>正在提交审核...</Text>
    </View>
  );

  // 渲染结果
  const renderResult = () => (
    <View style={styles.container}>
      <View style={styles.resultContent}>
        {kycStatus.status === 'approved' ? (
          <>
            <View style={[styles.resultIcon, { backgroundColor: 'rgba(34,197,94,0.15)' }]}>
              <FontAwesome6 name="shield-check" size={48} color="#22C55E" />
            </View>
            <ThemedText variant="h2" style={styles.resultTitle}>认证通过</ThemedText>
            <Text style={styles.resultDesc}>您的身份已通过验证</Text>
          </>
        ) : kycStatus.status === 'pending' ? (
          <>
            <View style={[styles.resultIcon, { backgroundColor: 'rgba(245,158,11,0.15)' }]}>
              <FontAwesome6 name="clock" size={48} color="#F59E0B" />
            </View>
            <ThemedText variant="h2" style={styles.resultTitle}>审核中</ThemedText>
            <Text style={styles.resultDesc}>请耐心等待人工审核</Text>
            <Text style={styles.resultTime}>
              提交时间：{kycStatus.submitted_at ? new Date(kycStatus.submitted_at).toLocaleString('zh-CN') : '-'}
            </Text>
          </>
        ) : (
          <>
            <View style={[styles.resultIcon, { backgroundColor: 'rgba(239,68,68,0.15)' }]}>
              <FontAwesome6 name="shield-xmark" size={48} color="#EF4444" />
            </View>
            <ThemedText variant="h2" style={styles.resultTitle}>认证被拒绝</ThemedText>
            <Text style={styles.resultDesc}>{kycStatus.reject_reason || '审核未通过'}</Text>
          </>
        )}
      </View>

      {(kycStatus.status === 'rejected' || kycStatus.status === 'approved' || kycStatus.status === 'pending') && (
        <TouchableOpacity 
          style={styles.startButton} 
          onPress={() => {
            if (kycStatus.status === 'rejected') {
              setStep('intro');
              setCapturedPhoto(null);
              setCapturedBase64(null);
            } else {
              router.back();
            }
          }}
        >
          <Text style={styles.startButtonText}>
            {kycStatus.status === 'rejected' ? '重新认证' : '返回'}
          </Text>
        </TouchableOpacity>
      )}
    </View>
  );

  if (loading) {
    return (
      <Screen backgroundColor="#000000" statusBarStyle="light">
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#F59E0B" />
        </View>
      </Screen>
    );
  }

  return (
    <Screen backgroundColor="#000000" statusBarStyle="light">
      {step === 'intro' && renderIntro()}
      {step === 'liveness' && renderLiveness()}
      {step === 'capture' && renderCapture()}
      {step === 'submitting' && renderSubmitting()}
      {step === 'result' && renderResult()}
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  introContent: {
    width: '100%',
    alignItems: 'center',
  },
  iconWrap: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: 'rgba(245,158,11,0.15)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  introTitle: {
    color: '#FFFFFF',
    marginBottom: 8,
  },
  introDesc: {
    color: '#6B7280',
    fontSize: 14,
    marginBottom: 40,
  },
  stepsList: {
    width: '100%',
    gap: 16,
    marginBottom: 32,
  },
  stepItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0A0A0A',
    padding: 16,
    borderRadius: 16,
    gap: 16,
  },
  stepIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: 'rgba(245,158,11,0.15)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  stepText: {
    flex: 1,
  },
  stepTitle: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '600',
  },
  stepDesc: {
    color: '#6B7280',
    fontSize: 13,
    marginTop: 2,
  },
  rejectNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(239,68,68,0.15)',
    padding: 12,
    borderRadius: 12,
    gap: 8,
  },
  rejectText: {
    color: '#EF4444',
    fontSize: 13,
    flex: 1,
  },
  startButton: {
    backgroundColor: '#F59E0B',
    paddingVertical: 16,
    paddingHorizontal: 48,
    borderRadius: 12,
    width: '100%',
    alignItems: 'center',
  },
  startButtonText: {
    color: '#000000',
    fontSize: 16,
    fontWeight: '600',
  },
  // Camera
  cameraContainer: {
    flex: 1,
    backgroundColor: '#000000',
  },
  camera: {
    flex: 1,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
  },
  faceGuide: {
    width: 260,
    height: 320,
    borderRadius: 160,
    borderWidth: 3,
    borderColor: '#F59E0B',
    backgroundColor: 'transparent',
  },
  livenessHeader: {
    position: 'absolute',
    top: 60,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  livenessTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
  },
  actionPrompt: {
    position: 'absolute',
    bottom: 180,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  actionIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: 'rgba(245,158,11,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  actionText: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '600',
  },
  countdownCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'rgba(245,158,11,0.9)',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 12,
    marginBottom: 8,
  },
  countdownText: {
    color: '#000000',
    fontSize: 28,
    fontWeight: '700',
  },
  progressDots: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 16,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#374151',
  },
  dotActive: {
    backgroundColor: '#F59E0B',
  },
  dotCompleted: {
    backgroundColor: '#22C55E',
  },
  // Capture
  captureHeader: {
    position: 'absolute',
    top: 60,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  captureTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
  },
  capturePrompt: {
    position: 'absolute',
    bottom: 180,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  capturePromptText: {
    color: '#FFFFFF',
    fontSize: 14,
    backgroundColor: 'rgba(0,0,0,0.6)',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
  },
  captureButton: {
    position: 'absolute',
    bottom: 60,
    alignSelf: 'center',
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  captureButtonInner: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#F59E0B',
  },
  captureActions: {
    position: 'absolute',
    bottom: 60,
    left: 24,
    right: 24,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  retakeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#374151',
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 12,
    gap: 8,
  },
  retakeText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '500',
  },
  submitButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#22C55E',
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 12,
    gap: 8,
  },
  submitText: {
    color: '#000000',
    fontSize: 15,
    fontWeight: '600',
  },
  submittingText: {
    color: '#FFFFFF',
    fontSize: 16,
    marginTop: 16,
  },
  // Result
  resultContent: {
    alignItems: 'center',
    marginBottom: 40,
  },
  resultIcon: {
    width: 96,
    height: 96,
    borderRadius: 48,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  resultTitle: {
    color: '#FFFFFF',
    marginBottom: 8,
  },
  resultDesc: {
    color: '#6B7280',
    fontSize: 14,
  },
  resultTime: {
    color: '#6B7280',
    fontSize: 12,
    marginTop: 16,
  },
});
