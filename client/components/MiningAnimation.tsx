import React, { useEffect } from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  withSequence,
  withDelay,
  withSpring,
  interpolate,
  Easing,
  runOnJS,
} from 'react-native-reanimated';
import { ThemedText } from '@/components/ThemedText';
import { useTheme } from '@/hooks/useTheme';

const { width } = Dimensions.get('window');

interface MiningAnimationProps {
  totalStaked: number;
  dailyReward: number;
  isActive?: boolean;
}

// 金币粒子组件
const CoinParticle = ({ delay, startX, startY }: { delay: number; startX: number; startY: number }) => {
  const translateY = useSharedValue(0);
  const translateX = useSharedValue(0);
  const opacity = useSharedValue(1);
  const scale = useSharedValue(0.5);
  const rotate = useSharedValue(0);

  useEffect(() => {
    translateY.value = withDelay(
      delay,
      withSequence(
        withTiming(-80, { duration: 800 }),
        withTiming(-120, { duration: 600 })
      )
    );
    translateX.value = withDelay(
      delay,
      withTiming((Math.random() - 0.5) * 60, { duration: 1400 })
    );
    opacity.value = withDelay(
      delay,
      withSequence(
        withTiming(1, { duration: 200 }),
        withDelay(800, withTiming(0, { duration: 400 }))
      )
    );
    scale.value = withDelay(
      delay,
      withSequence(
        withSpring(1),
        withDelay(800, withTiming(0, { duration: 400 }))
      )
    );
    rotate.value = withDelay(
      delay,
      withRepeat(withTiming(360, { duration: 1000 }), -1)
    );
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: translateY.value },
      { translateX: translateX.value },
      { scale: scale.value },
      { rotate: `${rotate.value}deg` },
    ],
    opacity: opacity.value,
  }));

  return (
    <Animated.View style={[styles.coinParticle, { left: startX, top: startY }, animatedStyle]}>
      <View style={styles.coinInner}>
        <ThemedText variant="tiny" style={styles.coinText}>₳</ThemedText>
      </View>
    </Animated.View>
  );
};

// 矿机机器组件
const MiningRig = ({ isActive }: { isActive: boolean }) => {
  const shake = useSharedValue(0);
  const glow = useSharedValue(0);
  const gearRotate = useSharedValue(0);
  const armSwing = useSharedValue(0);

  useEffect(() => {
    if (isActive) {
      // 震动效果
      shake.value = withRepeat(
        withSequence(
          withTiming(-2, { duration: 50 }),
          withTiming(2, { duration: 50 }),
          withTiming(-1, { duration: 50 }),
          withTiming(1, { duration: 50 }),
          withTiming(0, { duration: 50 })
        ),
        -1,
        false
      );
      
      // 发光效果
      glow.value = withRepeat(
        withSequence(
          withTiming(1, { duration: 800 }),
          withTiming(0.6, { duration: 800 })
        ),
        -1,
        false
      );
      
      // 齿轮旋转
      gearRotate.value = withRepeat(
        withTiming(360, { duration: 2000, easing: Easing.linear }),
        -1
      );
      
      // 手臂摆动
      armSwing.value = withRepeat(
        withSequence(
          withTiming(15, { duration: 400 }),
          withTiming(-15, { duration: 400 })
        ),
        -1,
        true
      );
    }
  }, [isActive]);

  const bodyStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: shake.value }],
  }));

  const glowStyle = useAnimatedStyle(() => ({
    opacity: glow.value,
    shadowOpacity: interpolate(glow.value, [0, 1], [0.3, 0.8]),
  }));

  const gearStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${gearRotate.value}deg` }],
  }));

  const armStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${armSwing.value}deg` }],
  }));

  return (
    <Animated.View style={[styles.rigContainer, bodyStyle]}>
      {/* 发光背景 */}
      <Animated.View style={[styles.glowEffect, glowStyle]} />
      
      {/* 矿机主体 */}
      <View style={styles.rigBody}>
        {/* 头部/控制面板 */}
        <View style={styles.rigHead}>
          <View style={styles.screenOuter}>
            <View style={styles.screenInner}>
              <ThemedText variant="tiny" style={styles.screenText}>⚡ MINING</ThemedText>
            </View>
          </View>
          {/* 指示灯 */}
          <View style={styles.lights}>
            <View style={[styles.light, { backgroundColor: '#22C55E' }]} />
            <View style={[styles.light, { backgroundColor: '#F59E0B' }]} />
            <View style={[styles.light, { backgroundColor: '#3B82F6' }]} />
          </View>
        </View>

        {/* 主体 */}
        <View style={styles.rigMain}>
          {/* 齿轮 */}
          <Animated.View style={[styles.gear, gearStyle]}>
            <View style={styles.gearInner}>
              <View style={styles.gearTeeth}>
                {[0, 45, 90, 135, 180, 225, 270, 315].map((angle) => (
                  <View 
                    key={angle} 
                    style={[styles.gearTooth, { transform: [{ rotate: `${angle}deg` }] }]} 
                  />
                ))}
              </View>
            </View>
          </Animated.View>
          
          {/* 手臂 */}
          <Animated.View style={[styles.arm, armStyle]}>
            <View style={styles.armSegment} />
            <View style={styles.pickaxe}>
              <View style={styles.pickaxeHead} />
            </View>
          </Animated.View>
        </View>

        {/* 底座 */}
        <View style={styles.rigBase}>
          <View style={styles.caterpillar}>
            {[1, 2, 3, 4, 5].map((i) => (
              <View key={i} style={styles.wheel} />
            ))}
          </View>
        </View>
      </View>

      {/* 矿石 */}
      <View style={styles.oreContainer}>
        <View style={[styles.ore, { backgroundColor: '#F59E0B' }]} />
        <View style={[styles.ore, { backgroundColor: '#FBBF24', transform: [{ scale: 0.7 }, { translateX: -5 }] }]} />
        <View style={[styles.oreSmall, { backgroundColor: '#FCD34D' }]} />
      </View>
    </Animated.View>
  );
};

// 主组件
export default function MiningAnimation({ totalStaked, dailyReward, isActive = true }: MiningAnimationProps) {
  const { theme } = useTheme();
  const particleCount = 6;
  
  // 收益数字动画
  const rewardValue = useSharedValue(0);
  
  useEffect(() => {
    rewardValue.value = withTiming(dailyReward, { duration: 1000 });
  }, [dailyReward]);

  const generateParticles = () => {
    const particles = [];
    for (let i = 0; i < particleCount; i++) {
      particles.push(
        <CoinParticle
          key={i}
          delay={i * 600}
          startX={width / 2 - 15 + (Math.random() - 0.5) * 40}
          startY={100}
        />
      );
    }
    return particles;
  };

  return (
    <View style={styles.container}>
      {/* 背景网格 */}
      <View style={styles.gridBackground}>
        {Array.from({ length: 8 }).map((_, i) => (
          <View key={i} style={styles.gridLine} />
        ))}
      </View>

      {/* 矿机 */}
      <MiningRig isActive={isActive} />

      {/* 金币粒子 */}
      {isActive && generateParticles()}

      {/* 底部信息 */}
      <View style={styles.infoContainer}>
        <View style={styles.infoRow}>
          <View style={styles.infoItem}>
            <ThemedText variant="caption" style={styles.infoLabel}>质押中</ThemedText>
            <ThemedText variant="smallMedium" style={styles.infoValue}>
              {totalStaked.toLocaleString()} ARA
            </ThemedText>
          </View>
          <View style={styles.divider} />
          <View style={styles.infoItem}>
            <ThemedText variant="caption" style={styles.infoLabel}>每日产出</ThemedText>
            <ThemedText variant="smallMedium" style={[styles.infoValue, { color: '#10B981' }]}>
              +{dailyReward.toFixed(4)} ARA
            </ThemedText>
          </View>
        </View>
      </View>

      {/* 状态指示器 */}
      {isActive && (
        <View style={styles.statusBadge}>
          <View style={styles.statusDot} />
          <ThemedText variant="tiny" style={styles.statusText}>挖矿中</ThemedText>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    height: 200,
    backgroundColor: '#0A0A0F',
    borderRadius: 20,
    marginHorizontal: 16,
    marginBottom: 16,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(245, 158, 11, 0.2)',
  },
  
  // 背景网格
  gridBackground: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    flexDirection: 'row',
    justifyContent: 'space-around',
    opacity: 0.1,
  },
  gridLine: {
    width: 1,
    height: '100%',
    backgroundColor: '#F59E0B',
  },

  // 矿机
  rigContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  glowEffect: {
    position: 'absolute',
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: 'rgba(245, 158, 11, 0.15)',
    shadowColor: '#F59E0B',
    shadowOffset: { width: 0, height: 0 },
    shadowRadius: 30,
  },
  rigBody: {
    alignItems: 'center',
  },
  rigHead: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  screenOuter: {
    backgroundColor: '#1F2937',
    borderRadius: 8,
    padding: 2,
    marginRight: 8,
  },
  screenInner: {
    backgroundColor: '#111827',
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: '#F59E0B',
  },
  screenText: {
    color: '#F59E0B',
    fontSize: 8,
    fontWeight: '600',
  },
  lights: {
    flexDirection: 'row',
    gap: 4,
  },
  light: {
    width: 6,
    height: 6,
    borderRadius: 3,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 0 },
  },
  
  // 主体
  rigMain: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  gear: {
    width: 50,
    height: 50,
    alignItems: 'center',
    justifyContent: 'center',
  },
  gearInner: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#374151',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#F59E0B',
  },
  gearTeeth: {
    position: 'absolute',
  },
  gearTooth: {
    position: 'absolute',
    width: 4,
    height: 8,
    backgroundColor: '#F59E0B',
    borderRadius: 2,
    top: -4,
    left: 18,
  },
  
  // 手臂
  arm: {
    width: 40,
    height: 8,
    backgroundColor: '#4B5563',
    borderRadius: 4,
    marginLeft: -10,
    flexDirection: 'row',
    alignItems: 'center',
  },
  armSegment: {
    flex: 1,
    height: 4,
    backgroundColor: '#6B7280',
    borderRadius: 2,
  },
  pickaxe: {
    width: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pickaxeHead: {
    width: 16,
    height: 8,
    backgroundColor: '#F59E0B',
    borderRadius: 2,
    transform: [{ rotate: '45deg' }],
  },
  
  // 底座
  rigBase: {
    marginTop: 4,
  },
  caterpillar: {
    flexDirection: 'row',
    gap: 2,
    backgroundColor: '#374151',
    padding: 4,
    borderRadius: 8,
  },
  wheel: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#1F2937',
    borderWidth: 2,
    borderColor: '#4B5563',
  },
  
  // 矿石
  oreContainer: {
    position: 'absolute',
    bottom: 30,
    right: 60,
    flexDirection: 'row',
  },
  ore: {
    width: 20,
    height: 16,
    borderRadius: 4,
    transform: [{ rotate: '15deg' }],
  },
  oreSmall: {
    width: 10,
    height: 8,
    borderRadius: 2,
    position: 'absolute',
    bottom: -5,
    left: 10,
  },

  // 金币粒子
  coinParticle: {
    position: 'absolute',
  },
  coinInner: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#F59E0B',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#FBBF24',
    shadowColor: '#F59E0B',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 8,
  },
  coinText: {
    color: '#78350F',
    fontWeight: '700',
  },

  // 底部信息
  infoContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(17, 24, 39, 0.9)',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderTopWidth: 1,
    borderTopColor: 'rgba(245, 158, 11, 0.2)',
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
  },
  infoItem: {
    alignItems: 'center',
  },
  infoLabel: {
    color: '#6B7280',
    marginBottom: 4,
  },
  infoValue: {
    color: '#FFFFFF',
  },
  divider: {
    width: 1,
    height: 30,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },

  // 状态指示器
  statusBadge: {
    position: 'absolute',
    top: 12,
    right: 12,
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
});
