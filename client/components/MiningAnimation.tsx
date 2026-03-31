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
} from 'react-native-reanimated';
import { ThemedText } from '@/components/ThemedText';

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

// 动漫矿工小人组件
const AnimeMiner = ({ isActive }: { isActive: boolean }) => {
  // 身体各部位的动画值
  const bodyBounce = useSharedValue(0);
  const armSwing = useSharedValue(0);
  const headBob = useSharedValue(0);
  const pickSwing = useSharedValue(0);
  const legSwing = useSharedValue(0);
  const eyeBlink = useSharedValue(0);
  const sweatDrop = useSharedValue(0);
  const sparkScale = useSharedValue(0);

  useEffect(() => {
    if (isActive) {
      // 身体上下弹跳
      bodyBounce.value = withRepeat(
        withSequence(
          withTiming(-8, { duration: 300 }),
          withTiming(0, { duration: 300 })
        ),
        -1,
        false
      );

      // 手臂挥动
      armSwing.value = withRepeat(
        withSequence(
          withTiming(-60, { duration: 300, easing: Easing.out(Easing.quad) }),
          withTiming(0, { duration: 200, easing: Easing.in(Easing.quad) })
        ),
        -1,
        false
      );

      // 头部摆动
      headBob.value = withRepeat(
        withSequence(
          withTiming(-10, { duration: 300 }),
          withTiming(0, { duration: 300 })
        ),
        -1,
        false
      );

      // 镐头挥动
      pickSwing.value = withRepeat(
        withSequence(
          withTiming(-80, { duration: 300 }),
          withTiming(20, { duration: 150, easing: Easing.out(Easing.bounce) })
        ),
        -1,
        false
      );

      // 腿部交替
      legSwing.value = withRepeat(
        withSequence(
          withTiming(15, { duration: 300 }),
          withTiming(-15, { duration: 300 })
        ),
        -1,
        true
      );

      // 眨眼
      eyeBlink.value = withRepeat(
        withDelay(
          2000,
          withSequence(
            withTiming(1, { duration: 100 }),
            withTiming(0, { duration: 100 })
          )
        ),
        -1,
        false
      );

      // 汗水
      sweatDrop.value = withRepeat(
        withSequence(
          withTiming(0, { duration: 500 }),
          withTiming(1, { duration: 800 }),
          withTiming(1.2, { duration: 300 })
        ),
        -1,
        false
      );

      // 火花
      sparkScale.value = withRepeat(
        withSequence(
          withDelay(250, withSpring(1.2)),
          withTiming(0, { duration: 100 })
        ),
        -1,
        false
      );
    }
  }, [isActive]);

  const bodyStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: bodyBounce.value }],
  }));

  const armStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${armSwing.value}deg` }],
  }));

  const headStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${headBob.value}deg` }],
  }));

  const pickStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${pickSwing.value}deg` }],
  }));

  const leftLegStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${legSwing.value}deg` }],
  }));

  const rightLegStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${-legSwing.value}deg` }],
  }));

  const eyeStyle = useAnimatedStyle(() => ({
    transform: [{ scaleY: 1 - eyeBlink.value * 0.9 }],
  }));

  const sweatStyle = useAnimatedStyle(() => ({
    opacity: sweatDrop.value > 0.5 ? 1 : 0,
    transform: [{ translateY: (sweatDrop.value - 0.5) * 20 }],
  }));

  const sparkStyle = useAnimatedStyle(() => ({
    opacity: sparkScale.value > 0.5 ? 1 : 0,
    transform: [{ scale: sparkScale.value }],
  }));

  return (
    <Animated.View style={[styles.minerContainer, bodyStyle]}>
      {/* 汗水 */}
      <Animated.View style={[styles.sweatDrop, sweatStyle]}>
        <View style={styles.sweatInner} />
      </Animated.View>

      {/* 火花效果 */}
      <Animated.View style={[styles.sparkContainer, sparkStyle]}>
        <View style={[styles.spark, { transform: [{ rotate: '0deg' }] }]} />
        <View style={[styles.spark, { transform: [{ rotate: '45deg' }] }]} />
        <View style={[styles.spark, { transform: [{ rotate: '90deg' }] }]} />
        <View style={[styles.spark, { transform: [{ rotate: '135deg' }] }]} />
      </Animated.View>

      {/* 头部 */}
      <Animated.View style={[styles.head, headStyle]}>
        {/* 安全帽 */}
        <View style={styles.helmet}>
          <View style={styles.helmetMain} />
          <View style={styles.helmetRim} />
          <View style={styles.helmetLight} />
        </View>
        
        {/* 脸部 */}
        <View style={styles.face}>
          {/* 眼睛 */}
          <Animated.View style={[styles.eyes, eyeStyle]}>
            <View style={styles.eye}>
              <View style={styles.pupil} />
            </View>
            <View style={styles.eye}>
              <View style={styles.pupil} />
            </View>
          </Animated.View>
          
          {/* 嘴巴 - 微笑 */}
          <View style={styles.mouth}>
            <View style={styles.mouthCurve} />
          </View>
          
          {/* 腮红 */}
          <View style={styles.blushLeft} />
          <View style={styles.blushRight} />
        </View>
      </Animated.View>

      {/* 身体 */}
      <View style={styles.body}>
        {/* 工作服 */}
        <View style={styles.jumpsuit}>
          <View style={styles.jumpsuitTop} />
          <View style={styles.jumpsuitBottom} />
        </View>
        
        {/* 工具腰带 */}
        <View style={styles.toolBelt}>
          <View style={styles.beltPocket} />
          <View style={styles.beltPocket} />
        </View>
      </View>

      {/* 手臂和镐头 */}
      <Animated.View style={[styles.armWithPick, armStyle]}>
        {/* 手臂 */}
        <View style={styles.armUpper}>
          <View style={styles.armLower} />
        </View>
        
        {/* 镐头 */}
        <Animated.View style={[styles.pickaxe, pickStyle]}>
          <View style={styles.pickHandle} />
          <View style={styles.pickHead}>
            <View style={styles.pickLeft} />
            <View style={styles.pickRight} />
          </View>
        </Animated.View>
      </Animated.View>

      {/* 腿部 */}
      <View style={styles.legs}>
        <Animated.View style={[styles.leg, leftLegStyle]}>
          <View style={styles.thigh} />
          <View style={styles.shin} />
          <View style={styles.boot} />
        </Animated.View>
        <Animated.View style={[styles.leg, rightLegStyle]}>
          <View style={styles.thigh} />
          <View style={styles.shin} />
          <View style={styles.boot} />
        </Animated.View>
      </View>

      {/* 地面矿石 */}
      <View style={styles.groundOre}>
        <View style={[styles.oreRock, styles.oreLarge]} />
        <View style={[styles.oreRock, styles.oreMedium]} />
        <View style={[styles.oreRock, styles.oreSmall]} />
      </View>
    </Animated.View>
  );
};

// 主组件
export default function MiningAnimation({ totalStaked, dailyReward, isActive = true }: MiningAnimationProps) {
  const particleCount = 6;
  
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
      {/* 矿工小人 */}
      <AnimeMiner isActive={isActive} />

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
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },

  // 矿工容器
  minerContainer: {
    alignItems: 'center',
    position: 'relative',
  },

  // 汗水
  sweatDrop: {
    position: 'absolute',
    top: 15,
    right: -15,
    width: 8,
    height: 12,
  },
  sweatInner: {
    width: 8,
    height: 12,
    backgroundColor: '#60A5FA',
    borderRadius: 4,
    opacity: 0.8,
  },

  // 火花
  sparkContainer: {
    position: 'absolute',
    top: 20,
    left: 30,
    width: 20,
    height: 20,
  },
  spark: {
    position: 'absolute',
    width: 12,
    height: 3,
    backgroundColor: '#FBBF24',
    borderRadius: 2,
    left: 4,
    top: 8,
  },

  // 头部
  head: {
    alignItems: 'center',
    marginBottom: -5,
    zIndex: 10,
  },
  helmet: {
    alignItems: 'center',
  },
  helmetMain: {
    width: 44,
    height: 28,
    backgroundColor: '#F59E0B',
    borderRadius: 22,
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
  },
  helmetRim: {
    width: 48,
    height: 6,
    backgroundColor: '#D97706',
    borderRadius: 2,
    marginTop: -2,
  },
  helmetLight: {
    position: 'absolute',
    top: 8,
    width: 10,
    height: 10,
    backgroundColor: '#FEF3C7',
    borderRadius: 5,
    shadowColor: '#FEF3C7',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 4,
  },
  face: {
    width: 38,
    height: 32,
    backgroundColor: '#FBBF24',
    borderRadius: 8,
    borderBottomLeftRadius: 12,
    borderBottomRightRadius: 12,
    marginTop: -2,
    alignItems: 'center',
    paddingTop: 8,
    borderWidth: 1,
    borderColor: '#D97706',
  },
  eyes: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 4,
  },
  eye: {
    width: 8,
    height: 8,
    backgroundColor: '#FFFFFF',
    borderRadius: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pupil: {
    width: 4,
    height: 4,
    backgroundColor: '#1F2937',
    borderRadius: 2,
  },
  mouth: {
    width: 12,
    height: 6,
    alignItems: 'center',
  },
  mouthCurve: {
    width: 12,
    height: 6,
    borderBottomWidth: 2,
    borderBottomColor: '#92400E',
    borderRadius: 6,
  },
  blushLeft: {
    position: 'absolute',
    left: 2,
    top: 14,
    width: 8,
    height: 4,
    backgroundColor: '#FB923C',
    borderRadius: 2,
    opacity: 0.6,
  },
  blushRight: {
    position: 'absolute',
    right: 2,
    top: 14,
    width: 8,
    height: 4,
    backgroundColor: '#FB923C',
    borderRadius: 2,
    opacity: 0.6,
  },

  // 身体
  body: {
    alignItems: 'center',
    marginTop: -3,
  },
  jumpsuit: {
    alignItems: 'center',
  },
  jumpsuitTop: {
    width: 36,
    height: 24,
    backgroundColor: '#10B981',
    borderRadius: 4,
  },
  jumpsuitBottom: {
    width: 32,
    height: 16,
    backgroundColor: '#059669',
    borderRadius: 2,
  },
  toolBelt: {
    flexDirection: 'row',
    gap: 6,
    marginTop: -16,
    paddingHorizontal: 4,
    backgroundColor: '#78350F',
    paddingVertical: 3,
    borderRadius: 2,
  },
  beltPocket: {
    width: 10,
    height: 8,
    backgroundColor: '#92400E',
    borderRadius: 2,
  },

  // 手臂和镐头
  armWithPick: {
    position: 'absolute',
    right: -20,
    top: 35,
    alignItems: 'center',
    zIndex: 5,
  },
  armUpper: {
    width: 10,
    height: 16,
    backgroundColor: '#FBBF24',
    borderRadius: 5,
    alignItems: 'center',
    paddingTop: 10,
  },
  armLower: {
    width: 8,
    height: 14,
    backgroundColor: '#F59E0B',
    borderRadius: 4,
  },
  pickaxe: {
    position: 'absolute',
    left: 15,
    top: 20,
    alignItems: 'center',
  },
  pickHandle: {
    width: 6,
    height: 28,
    backgroundColor: '#92400E',
    borderRadius: 3,
  },
  pickHead: {
    position: 'absolute',
    top: -8,
    flexDirection: 'row',
  },
  pickLeft: {
    width: 16,
    height: 8,
    backgroundColor: '#6B7280',
    borderRadius: 2,
    transform: [{ rotate: '-30deg' }],
  },
  pickRight: {
    width: 16,
    height: 8,
    backgroundColor: '#6B7280',
    borderRadius: 2,
    transform: [{ rotate: '30deg' }],
    marginLeft: -8,
  },

  // 腿部
  legs: {
    flexDirection: 'row',
    gap: 4,
    marginTop: 2,
  },
  leg: {
    alignItems: 'center',
  },
  thigh: {
    width: 12,
    height: 16,
    backgroundColor: '#059669',
    borderRadius: 3,
  },
  shin: {
    width: 10,
    height: 12,
    backgroundColor: '#FBBF24',
    borderRadius: 3,
  },
  boot: {
    width: 14,
    height: 8,
    backgroundColor: '#78350F',
    borderRadius: 3,
    marginTop: -2,
  },

  // 地面矿石
  groundOre: {
    position: 'absolute',
    bottom: -15,
    flexDirection: 'row',
    gap: 6,
  },
  oreRock: {
    backgroundColor: '#10B981',
  },
  oreLarge: {
    width: 24,
    height: 18,
    borderRadius: 6,
    transform: [{ rotate: '10deg' }],
  },
  oreMedium: {
    width: 16,
    height: 12,
    borderRadius: 4,
    backgroundColor: '#34D399',
    transform: [{ rotate: '-5deg' }],
  },
  oreSmall: {
    width: 10,
    height: 8,
    borderRadius: 3,
    backgroundColor: '#6EE7B7',
  },

  // 金币粒子
  coinParticle: {
    position: 'absolute',
  },
  coinInner: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#10B981',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#34D399',
    shadowColor: '#10B981',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 8,
  },
  coinText: {
    color: '#064E3B',
    fontWeight: '700',
  },

  // 底部信息
  infoContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingVertical: 12,
    paddingHorizontal: 16,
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
    top: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(16, 185, 129, 0.15)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 6,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#10B981',
  },
  statusText: {
    color: '#10B981',
  },
});
