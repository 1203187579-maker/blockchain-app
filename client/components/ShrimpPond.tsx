import React, { useEffect, useRef, useMemo, useCallback } from 'react';
import { View, StyleSheet, Dimensions, Animated, Easing } from 'react-native';
import { ThemedText } from '@/components/ThemedText';

const { width } = Dimensions.get('window');
const POND_HEIGHT = 280;

// 虾的类型定义
type ShrimpType = 'normal' | 'golden' | 'rainbow';

interface ShrimpProps {
  id: number;
  type: ShrimpType;
  size: number;
  startX: number;
  startY: number;
  delay: number;
  isActive: boolean;
}

// 单只虾组件
const Shrimp: React.FC<ShrimpProps> = ({ type, size, startX, startY, delay, isActive }) => {
  const translateX = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(0)).current;
  const rotate = useRef(new Animated.Value(0)).current;
  const tailWag = useRef(new Animated.Value(0)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  
  // 游动方向和速度
  const direction = useRef(Math.random() > 0.5 ? 1 : -1).current;
  const speed = useRef(3000 + Math.random() * 2000).current;
  const swimDistance = useRef(80 + Math.random() * 60).current;

  useEffect(() => {
    if (!isActive) return;

    // 淡入动画
    Animated.sequence([
      Animated.delay(delay),
      Animated.timing(opacity, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }),
    ]).start();

    // 游动动画 - 水平移动
    Animated.loop(
      Animated.sequence([
        Animated.timing(translateX, {
          toValue: swimDistance * direction,
          duration: speed,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(translateX, {
          toValue: -swimDistance * direction,
          duration: speed,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ])
    ).start();

    // 上下游动
    Animated.loop(
      Animated.sequence([
        Animated.timing(translateY, {
          toValue: -20 - Math.random() * 30,
          duration: 2000 + Math.random() * 1000,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(translateY, {
          toValue: 20 + Math.random() * 30,
          duration: 2000 + Math.random() * 1000,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ])
    ).start();

    // 尾巴摆动
    Animated.loop(
      Animated.sequence([
        Animated.timing(tailWag, {
          toValue: 1,
          duration: 150,
          useNativeDriver: true,
        }),
        Animated.timing(tailWag, {
          toValue: -1,
          duration: 150,
          useNativeDriver: true,
        }),
      ])
    ).start();

    // 方向旋转
    Animated.timing(rotate, {
      toValue: direction === 1 ? 0 : 1,
      duration: 0,
      useNativeDriver: true,
    }).start();
  }, [isActive]);

  const rotateValue = rotate.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '180deg'],
  });

  const tailRotate = tailWag.interpolate({
    inputRange: [-1, 0, 1],
    outputRange: ['-20deg', '0deg', '20deg'],
  });

  // 根据类型设置颜色
  const getShrimpColors = () => {
    switch (type) {
      case 'golden':
        return {
          body: '#FFD700',
          bodyDark: '#FFA500',
          tail: '#FFEC8B',
          eye: '#1F2937',
          glow: 'rgba(255, 215, 0, 0.6)',
        };
      case 'rainbow':
        return {
          body: '#FF69B4',
          bodyDark: '#FF1493',
          tail: '#87CEEB',
          eye: '#1F2937',
          glow: 'rgba(255, 105, 180, 0.6)',
        };
      default:
        return {
          body: '#FFA07A',
          bodyDark: '#FA8072',
          tail: '#FFB6C1',
          eye: '#1F2937',
          glow: 'rgba(255, 160, 122, 0.3)',
        };
    }
  };

  const colors = getShrimpColors();
  const actualSize = size * (type === 'rainbow' ? 1.3 : type === 'golden' ? 1.15 : 1);

  if (!isActive) return null;

  return (
    <Animated.View
      style={[
        styles.shrimpContainer,
        {
          left: startX,
          top: startY,
          opacity,
          transform: [
            { translateX },
            { translateY },
            { rotate: rotateValue },
          ],
        },
      ]}
    >
      {/* 发光效果 */}
      <View style={[styles.shrimpGlow, { 
        width: actualSize * 2.5, 
        height: actualSize * 1.5,
        backgroundColor: colors.glow,
      }]} />
      
      {/* 虾身体 */}
      <View style={[styles.shrimpBody, { 
        width: actualSize, 
        height: actualSize * 0.6,
        backgroundColor: colors.body,
        borderRadius: actualSize * 0.3,
      }]}>
        {/* 身体纹理 */}
        <View style={[styles.bodyStripe, { backgroundColor: colors.bodyDark, width: actualSize * 0.15 }]} />
        <View style={[styles.bodyStripe, { backgroundColor: colors.bodyDark, width: actualSize * 0.1, left: actualSize * 0.3 }]} />
        <View style={[styles.bodyStripe, { backgroundColor: colors.bodyDark, width: actualSize * 0.12, left: actualSize * 0.55 }]} />
      </View>

      {/* 虾尾 */}
      <Animated.View style={[
        styles.shrimpTail,
        {
          width: actualSize * 0.8,
          height: actualSize * 0.5,
          backgroundColor: colors.tail,
          transform: [{ rotate: tailRotate }],
        },
      ]}>
        <View style={[styles.tailSegment, { width: actualSize * 0.3 }]} />
        <View style={[styles.tailSegment, { width: actualSize * 0.2, left: actualSize * 0.35 }]} />
      </Animated.View>

      {/* 虾头 */}
      <View style={[styles.shrimpHead, {
        width: actualSize * 0.5,
        height: actualSize * 0.45,
        backgroundColor: colors.body,
      }]}>
        {/* 眼睛 */}
        <View style={styles.shrimpEye}>
          <View style={[styles.eyePupil, { backgroundColor: colors.eye }]} />
          <View style={styles.eyeShine} />
        </View>
        {/* 触须 */}
        <View style={[styles.antenna, { transform: [{ rotate: '-30deg' }] }]} />
        <View style={[styles.antenna, { left: actualSize * 0.15, transform: [{ rotate: '30deg' }] }]} />
      </View>

      {/* 虾腿 */}
      <View style={styles.shrimpLegs}>
        <View style={[styles.leg, { left: actualSize * 0.1 }]} />
        <View style={[styles.leg, { left: actualSize * 0.25 }]} />
        <View style={[styles.leg, { left: actualSize * 0.4 }]} />
      </View>
    </Animated.View>
  );
};

// 气泡组件
const Bubble = ({ startX, delay, size }: { startX: number; delay: number; size: number }) => {
  const translateY = useRef(new Animated.Value(0)).current;
  const translateX = useRef(new Animated.Value(0)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(0.5)).current;

  useEffect(() => {
    const duration = 4000 + Math.random() * 2000;
    
    Animated.loop(
      Animated.sequence([
        Animated.delay(delay),
        Animated.parallel([
          Animated.timing(translateY, {
            toValue: -POND_HEIGHT - 50,
            duration: duration,
            useNativeDriver: true,
          }),
          Animated.timing(opacity, {
            toValue: 0.8,
            duration: 300,
            useNativeDriver: true,
          }),
          Animated.sequence([
            Animated.timing(scale, {
              toValue: 1,
              duration: 500,
              useNativeDriver: true,
            }),
            Animated.delay(duration - 1500),
            Animated.timing(opacity, {
              toValue: 0,
              duration: 500,
              useNativeDriver: true,
            }),
          ]),
          // 轻微左右摇摆
          Animated.loop(
            Animated.sequence([
              Animated.timing(translateX, {
                toValue: 10,
                duration: 800,
                easing: Easing.inOut(Easing.sin),
                useNativeDriver: true,
              }),
              Animated.timing(translateX, {
                toValue: -10,
                duration: 800,
                easing: Easing.inOut(Easing.sin),
                useNativeDriver: true,
              }),
            ])
          ),
        ]),
      ])
    ).start();
  }, []);

  return (
    <Animated.View
      style={[
        styles.bubble,
        {
          left: startX,
          bottom: 0,
          width: size,
          height: size,
          borderRadius: size / 2,
          opacity,
          transform: [{ translateY }, { translateX }, { scale }],
        },
      ]}
    >
      <View style={[styles.bubbleShine, { width: size * 0.4, height: size * 0.3 }]} />
    </Animated.View>
  );
};

// 水波纹组件
const WaterWave = ({ delay, amplitude }: { delay: number; amplitude: number }) => {
  const translateY = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.delay(delay),
        Animated.timing(translateY, {
          toValue: amplitude,
          duration: 2000,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(translateY, {
          toValue: -amplitude,
          duration: 2000,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  return (
    <Animated.View
      style={[
        styles.waterWave,
        {
          transform: [{ translateY }],
        },
      ]}
    />
  );
};

// 水面光斑
const LightSpot = ({ x, y, delay }: { x: number; y: number; delay: number }) => {
  const opacity = useRef(new Animated.Value(0.3)).current;
  const scale = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.delay(delay),
        Animated.parallel([
          Animated.timing(opacity, {
            toValue: 0.8,
            duration: 1500,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: true,
          }),
          Animated.timing(scale, {
            toValue: 1.5,
            duration: 1500,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: true,
          }),
        ]),
        Animated.parallel([
          Animated.timing(opacity, {
            toValue: 0.3,
            duration: 1500,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: true,
          }),
          Animated.timing(scale, {
            toValue: 1,
            duration: 1500,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: true,
          }),
        ]),
      ])
    ).start();
  }, []);

  return (
    <Animated.View
      style={[
        styles.lightSpot,
        {
          left: x,
          top: y,
          opacity,
          transform: [{ scale }],
        },
      ]}
    />
  );
};

interface ShrimpPondProps {
  totalStaked: number;
  dailyReward: number;
  isActive?: boolean;
  dailyRateDisplay?: string;
}

export default function ShrimpPond({ totalStaked, dailyReward, isActive = true, dailyRateDisplay }: ShrimpPondProps) {
  // 根据质押金额计算虾的数量和类型
  const shrimpConfig = useMemo(() => {
    if (totalStaked <= 0) {
      return { count: 0, types: { normal: 0, golden: 0, rainbow: 0 } };
    }

    let count: number;
    let normalCount = 0;
    let goldenCount = 0;
    let rainbowCount = 0;

    if (totalStaked < 100) {
      count = Math.min(5, Math.max(3, Math.floor(totalStaked / 20)));
      normalCount = count;
    } else if (totalStaked < 1000) {
      count = Math.min(12, Math.max(8, Math.floor(totalStaked / 80)));
      normalCount = Math.floor(count * 0.7);
      goldenCount = count - normalCount;
    } else if (totalStaked < 5000) {
      count = Math.min(18, Math.max(12, Math.floor(totalStaked / 300)));
      normalCount = Math.floor(count * 0.5);
      goldenCount = Math.floor(count * 0.4);
      rainbowCount = count - normalCount - goldenCount;
    } else {
      count = Math.min(25, Math.max(18, Math.floor(totalStaked / 500)));
      normalCount = Math.floor(count * 0.3);
      goldenCount = Math.floor(count * 0.4);
      rainbowCount = count - normalCount - goldenCount;
    }

    return {
      count,
      types: { normal: normalCount, golden: goldenCount, rainbow: rainbowCount },
    };
  }, [totalStaked]);

  // 生成虾的位置
  const shrimpPositions = useMemo(() => {
    const positions: Array<{ x: number; y: number; type: ShrimpType; size: number }> = [];
    const { types } = shrimpConfig;
    const margin = 60;

    // 普通虾
    for (let i = 0; i < types.normal; i++) {
      positions.push({
        x: margin + Math.random() * (width - margin * 2),
        y: 80 + Math.random() * (POND_HEIGHT - 160),
        type: 'normal',
        size: 28 + Math.random() * 8,
      });
    }

    // 金色虾
    for (let i = 0; i < types.golden; i++) {
      positions.push({
        x: margin + Math.random() * (width - margin * 2),
        y: 60 + Math.random() * (POND_HEIGHT - 140),
        type: 'golden',
        size: 32 + Math.random() * 6,
      });
    }

    // 彩虹虾
    for (let i = 0; i < types.rainbow; i++) {
      positions.push({
        x: margin + Math.random() * (width - margin * 2),
        y: 50 + Math.random() * (POND_HEIGHT - 120),
        type: 'rainbow',
        size: 36 + Math.random() * 8,
      });
    }

    return positions;
  }, [shrimpConfig]);

  // 生成气泡
  const bubbles = useMemo(() => {
    const count = isActive ? 8 : 2;
    return Array.from({ length: count }, (_, i) => ({
      id: i,
      x: 30 + Math.random() * (width - 60),
      delay: i * 600 + Math.random() * 500,
      size: 6 + Math.random() * 8,
    }));
  }, [isActive]);

  // 生成光斑
  const lightSpots = useMemo(() => {
    return Array.from({ length: 5 }, (_, i) => ({
      id: i,
      x: 20 + Math.random() * (width - 40),
      y: 20 + Math.random() * 60,
      delay: i * 400,
    }));
  }, []);

  // 根据质押金额返回提示文案
  const getPondMessage = useCallback(() => {
    if (totalStaked <= 0) {
      return '池塘空空，快投放虾苗吧！';
    } else if (totalStaked < 100) {
      return '虾苗已投放，正在努力成长...';
    } else if (totalStaked < 1000) {
      return '小虾们正在欢快游动！';
    } else if (totalStaked < 5000) {
      return '虾塘热闹非凡，收益满满！';
    } else {
      return '🦐 虾塘爆满！金色传说！';
    }
  }, [totalStaked]);

  return (
    <View style={styles.container}>
      {/* 水面渐变背景 */}
      <View style={styles.waterBackground}>
        <View style={styles.waterSurface} />
        <View style={styles.waterDeep} />
      </View>

      {/* 水波纹 */}
      <WaterWave delay={0} amplitude={5} />
      <WaterWave delay={500} amplitude={8} />
      <WaterWave delay={1000} amplitude={4} />

      {/* 光斑 */}
      {lightSpots.map((spot) => (
        <LightSpot key={spot.id} x={spot.x} y={spot.y} delay={spot.delay} />
      ))}

      {/* 气泡 */}
      {bubbles.map((bubble) => (
        <Bubble key={bubble.id} startX={bubble.x} delay={bubble.delay} size={bubble.size} />
      ))}

      {/* 虾群 */}
      {shrimpPositions.map((shrimp, index) => (
        <Shrimp
          key={index}
          id={index}
          type={shrimp.type}
          size={shrimp.size}
          startX={shrimp.x}
          startY={shrimp.y}
          delay={index * 150}
          isActive={isActive && totalStaked > 0}
        />
      ))}

      {/* 信息面板 */}
      <View style={styles.infoPanel}>
        <View style={styles.infoRow}>
          <View style={styles.infoItem}>
            <ThemedText variant="tiny" style={styles.infoLabel}>质押总量</ThemedText>
            <ThemedText variant="smallMedium" style={styles.infoValue}>
              {totalStaked.toLocaleString('en-US', { maximumFractionDigits: 2 })} GPU
            </ThemedText>
          </View>
          <View style={styles.infoDivider} />
          <View style={styles.infoItem}>
            <ThemedText variant="tiny" style={styles.infoLabel}>日收益</ThemedText>
            <ThemedText variant="smallMedium" style={[styles.infoValue, { color: '#FFD700' }]}>
              {dailyRateDisplay || `+${dailyReward.toFixed(4)} GPU`}
            </ThemedText>
          </View>
          <View style={styles.infoDivider} />
          <View style={styles.infoItem}>
            <ThemedText variant="tiny" style={styles.infoLabel}>虾数量</ThemedText>
            <ThemedText variant="smallMedium" style={[styles.infoValue, { color: '#FF69B4' }]}>
              🦐 {shrimpConfig.count}
            </ThemedText>
          </View>
        </View>
      </View>

      {/* 状态提示 */}
      {isActive && totalStaked > 0 && (
        <View style={styles.statusBadge}>
          <View style={styles.statusDot} />
          <ThemedText variant="tiny" style={styles.statusText}>养殖中</ThemedText>
        </View>
      )}

      {/* 底部提示文案 */}
      <View style={styles.messageContainer}>
        <ThemedText variant="caption" style={styles.pondMessage}>
          {getPondMessage()}
        </ThemedText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    height: POND_HEIGHT,
    marginHorizontal: 16,
    marginVertical: 12,
    borderRadius: 20,
    overflow: 'hidden',
    position: 'relative',
  },
  waterBackground: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  waterSurface: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '40%',
    backgroundColor: 'rgba(64, 180, 229, 0.4)',
  },
  waterDeep: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '70%',
    backgroundColor: 'rgba(20, 90, 150, 0.6)',
  },
  waterWave: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
  },
  lightSpot: {
    position: 'absolute',
    width: 30,
    height: 15,
    backgroundColor: 'rgba(255, 255, 255, 0.4)',
    borderRadius: 15,
    shadowColor: '#FFFFFF',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 10,
  },
  bubble: {
    position: 'absolute',
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.5)',
  },
  bubbleShine: {
    position: 'absolute',
    top: 2,
    left: 2,
    backgroundColor: 'rgba(255, 255, 255, 0.6)',
    borderRadius: 4,
  },
  shrimpContainer: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  shrimpGlow: {
    position: 'absolute',
    borderRadius: 50,
    opacity: 0.5,
  },
  shrimpBody: {
    position: 'relative',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
  },
  bodyStripe: {
    position: 'absolute',
    top: '20%',
    height: '60%',
    borderRadius: 2,
    opacity: 0.3,
  },
  shrimpTail: {
    position: 'absolute',
    right: -15,
    top: '50%',
    marginTop: -10,
    borderRadius: 10,
    opacity: 0.8,
  },
  tailSegment: {
    position: 'absolute',
    height: '100%',
    borderRadius: 5,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
  },
  shrimpHead: {
    position: 'absolute',
    left: -12,
    top: '50%',
    marginTop: -8,
    borderRadius: 8,
    borderTopLeftRadius: 12,
  },
  shrimpEye: {
    position: 'absolute',
    top: 2,
    left: 2,
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  eyePupil: {
    width: 3,
    height: 3,
    borderRadius: 1.5,
  },
  eyeShine: {
    position: 'absolute',
    top: 1,
    right: 1,
    width: 2,
    height: 2,
    borderRadius: 1,
    backgroundColor: '#FFFFFF',
  },
  antenna: {
    position: 'absolute',
    top: -6,
    left: 4,
    width: 2,
    height: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.6)',
    borderRadius: 1,
  },
  shrimpLegs: {
    position: 'absolute',
    bottom: -4,
    left: 0,
    right: 0,
    height: 8,
  },
  leg: {
    position: 'absolute',
    width: 2,
    height: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.4)',
    borderRadius: 1,
    transform: [{ rotate: '-30deg' }],
  },
  infoPanel: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
  },
  infoItem: {
    alignItems: 'center',
    flex: 1,
  },
  infoLabel: {
    color: 'rgba(255, 255, 255, 0.6)',
    marginBottom: 4,
  },
  infoValue: {
    color: '#FFFFFF',
  },
  infoDivider: {
    width: 1,
    height: 24,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  statusBadge: {
    position: 'absolute',
    top: 10,
    right: 10,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(34, 197, 94, 0.2)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 6,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#22C55E',
  },
  statusText: {
    color: '#22C55E',
  },
  messageContainer: {
    position: 'absolute',
    top: 10,
    left: 10,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  pondMessage: {
    color: 'rgba(255, 255, 255, 0.8)',
  },
});
