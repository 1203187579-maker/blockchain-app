import React, { useEffect, useRef, useMemo } from 'react';
import { View, StyleSheet, Dimensions, Animated, Easing } from 'react-native';

const { width } = Dimensions.get('window');
const POND_HEIGHT = 260;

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

// 真实风格的虾组件
const RealisticShrimp: React.FC<ShrimpProps> = ({ type, size, startX, startY, delay, isActive }) => {
  const translateX = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(0)).current;
  const bodyWave = useRef(new Animated.Value(0)).current;
  const tailWave = useRef(new Animated.Value(0)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  const scaleX = useRef(new Animated.Value(1)).current;
  
  const direction = useRef(Math.random() > 0.5 ? 1 : -1).current;
  const speed = useRef(4000 + Math.random() * 3000).current;
  const swimDistance = useRef(60 + Math.random() * 80).current;
  const verticalRange = useRef(15 + Math.random() * 25).current;

  useEffect(() => {
    if (!isActive) return;

    // 淡入
    Animated.sequence([
      Animated.delay(delay),
      Animated.timing(opacity, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
    ]).start();

    // 水平游动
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

    // 垂直游动
    Animated.loop(
      Animated.sequence([
        Animated.timing(translateY, {
          toValue: -verticalRange,
          duration: 2500 + Math.random() * 1000,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(translateY, {
          toValue: verticalRange,
          duration: 2500 + Math.random() * 1000,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ])
    ).start();

    // 身体波动 - 虾游泳时的身体弯曲
    Animated.loop(
      Animated.sequence([
        Animated.timing(bodyWave, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(bodyWave, {
          toValue: -1,
          duration: 200,
          useNativeDriver: true,
        }),
      ])
    ).start();

    // 尾部摆动
    Animated.loop(
      Animated.sequence([
        Animated.timing(tailWave, {
          toValue: 1,
          duration: 180,
          useNativeDriver: true,
        }),
        Animated.timing(tailWave, {
          toValue: -1,
          duration: 180,
          useNativeDriver: true,
        }),
      ])
    ).start();

    // 设置朝向
    scaleX.setValue(direction === 1 ? 1 : -1);
  }, [isActive]);

  const bodyRotate = bodyWave.interpolate({
    inputRange: [-1, 0, 1],
    outputRange: ['-8deg', '0deg', '8deg'],
  });

  const tailRotate = tailWave.interpolate({
    inputRange: [-1, 0, 1],
    outputRange: ['-25deg', '0deg', '25deg'],
  });

  // 根据类型设置颜色 - 更真实的虾颜色
  const getShrimpColors = () => {
    switch (type) {
      case 'golden':
        return {
          body: '#E8A838',          // 金橙色虾体
          bodyLight: '#F5C563',      // 浅色部分
          bodyDark: '#C4872E',       // 深色条纹
          tail: '#F0D890',           // 尾部浅色
          eye: '#1A1A1A',            // 眼球
          highlight: 'rgba(255, 215, 100, 0.4)', // 高光
        };
      case 'rainbow':
        return {
          body: '#FF6B9D',           // 粉红色虾体
          bodyLight: '#FFB8D0',      // 浅色部分
          bodyDark: '#E54A7A',       // 深色条纹
          tail: '#FFD4E5',           // 尾部
          eye: '#1A1A1A',
          highlight: 'rgba(255, 150, 200, 0.4)',
        };
      default:
        return {
          body: '#E8A87C',           // 自然虾橙色
          bodyLight: '#F5C9A8',      // 浅色腹部
          bodyDark: '#C4855C',       // 深色条纹
          tail: '#F5D8B8',           // 半透明尾部
          eye: '#1A1A1A',
          highlight: 'rgba(255, 180, 130, 0.3)',
        };
    }
  };

  const colors = getShrimpColors();
  const scale = type === 'rainbow' ? 1.2 : type === 'golden' ? 1.1 : 1;
  const actualSize = size * scale;

  if (!isActive) return null;

  return (
    <Animated.View
      style={[
        styles.shrimpContainer,
        {
          left: startX,
          top: startY,
          opacity,
          width: actualSize * 2.2,
          height: actualSize * 0.9,
          transform: [
            { translateX },
            { translateY },
            { scaleX },
          ],
        },
      ]}
    >
      {/* 虾身体 - 使用多个节段模拟真实虾的身体 */}
      <Animated.View style={[
        styles.shrimpBody,
        {
          width: actualSize * 1.4,
          height: actualSize * 0.55,
          transform: [{ rotate: bodyRotate }],
        }
      ]}>
        {/* 主身体 - 带渐变效果的节段 */}
        <View style={[
          styles.bodySegment,
          {
            width: actualSize * 1.4,
            height: actualSize * 0.55,
            backgroundColor: colors.body,
            borderRadius: actualSize * 0.25,
          }
        ]}>
          {/* 身体条纹 */}
          <View style={[
            styles.stripe,
            { 
              left: actualSize * 0.25, 
              backgroundColor: colors.bodyDark,
              opacity: 0.6,
            }
          ]} />
          <View style={[
            styles.stripe,
            { 
              left: actualSize * 0.5, 
              backgroundColor: colors.bodyDark,
              opacity: 0.5,
            }
          ]} />
          <View style={[
            styles.stripe,
            { 
              left: actualSize * 0.75, 
              backgroundColor: colors.bodyDark,
              opacity: 0.4,
            }
          ]} />
          
          {/* 腹部浅色区域 */}
          <View style={[
            styles.underbelly,
            {
              width: actualSize * 1.2,
              backgroundColor: colors.bodyLight,
              opacity: 0.7,
            }
          ]} />
        </View>
      </Animated.View>

      {/* 虾尾 - 扇形尾鳍 */}
      <Animated.View style={[
        styles.shrimpTail,
        {
          left: actualSize * 1.25,
          width: actualSize * 0.7,
          height: actualSize * 0.45,
          transform: [{ rotate: tailRotate }],
        }
      ]}>
        {/* 尾鳍主体 */}
        <View style={[
          styles.tailFan,
          {
            backgroundColor: colors.tail,
            width: actualSize * 0.65,
            height: actualSize * 0.4,
          }
        ]}>
          {/* 尾鳍纹理 */}
          <View style={[styles.tailLine, { height: actualSize * 0.35, backgroundColor: colors.bodyDark, opacity: 0.3, transform: [{ rotate: '-15deg' }] }]} />
          <View style={[styles.tailLine, { height: actualSize * 0.35, backgroundColor: colors.bodyDark, opacity: 0.3 }]} />
          <View style={[styles.tailLine, { height: actualSize * 0.35, backgroundColor: colors.bodyDark, opacity: 0.3, transform: [{ rotate: '15deg' }] }]} />
        </View>
      </Animated.View>

      {/* 虾头 */}
      <View style={[
        styles.shrimpHead,
        {
          width: actualSize * 0.5,
          height: actualSize * 0.48,
          backgroundColor: colors.body,
          borderRadius: actualSize * 0.2,
        }
      ]}>
        {/* 头部高光 */}
        <View style={[
          styles.headHighlight,
          {
            backgroundColor: colors.highlight,
          }
        ]} />
        
        {/* 眼睛 */}
        <View style={[
          styles.eye,
          {
            width: actualSize * 0.12,
            height: actualSize * 0.12,
            backgroundColor: colors.eye,
            borderRadius: actualSize * 0.06,
          }
        ]}>
          <View style={[
            styles.eyeShine,
            {
              width: actualSize * 0.04,
              height: actualSize * 0.04,
            }
          ]} />
        </View>
        
        {/* 触须 */}
        <View style={[
          styles.antenna,
          {
            width: actualSize * 0.35,
            backgroundColor: colors.bodyDark,
          }
        ]} />
        <View style={[
          styles.antenna2,
          {
            width: actualSize * 0.28,
            backgroundColor: colors.bodyDark,
          }
        ]} />
      </View>

      {/* 步足 - 细小的腿 */}
      <View style={styles.legs}>
        <View style={[
          styles.leg,
          { backgroundColor: colors.bodyDark, left: actualSize * 0.15 }
        ]} />
        <View style={[
          styles.leg,
          { backgroundColor: colors.bodyDark, left: actualSize * 0.3 }
        ]} />
        <View style={[
          styles.leg,
          { backgroundColor: colors.bodyDark, left: actualSize * 0.45 }
        ]} />
        <View style={[
          styles.leg,
          { backgroundColor: colors.bodyDark, left: actualSize * 0.6 }
        ]} />
      </View>
    </Animated.View>
  );
};

// 气泡组件 - 更自然的气泡
const Bubble = ({ startX, delay, size }: { startX: number; delay: number; size: number }) => {
  const translateY = useRef(new Animated.Value(0)).current;
  const translateX = useRef(new Animated.Value(0)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(0.6)).current;

  useEffect(() => {
    const duration = 5000 + Math.random() * 3000;
    
    Animated.loop(
      Animated.sequence([
        Animated.delay(delay),
        Animated.parallel([
          Animated.timing(translateY, {
            toValue: -POND_HEIGHT - 80,
            duration: duration,
            useNativeDriver: true,
          }),
          Animated.timing(opacity, {
            toValue: 0.6,
            duration: 400,
            useNativeDriver: true,
          }),
          Animated.timing(scale, {
            toValue: 1,
            duration: 600,
            useNativeDriver: true,
          }),
          Animated.loop(
            Animated.sequence([
              Animated.timing(translateX, {
                toValue: 8,
                duration: 1200,
                easing: Easing.inOut(Easing.sin),
                useNativeDriver: true,
              }),
              Animated.timing(translateX, {
                toValue: -8,
                duration: 1200,
                easing: Easing.inOut(Easing.sin),
                useNativeDriver: true,
              }),
            ])
          ),
        ]),
        Animated.timing(opacity, {
          toValue: 0,
          duration: 400,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  return (
    <Animated.View
      style={[
        styles.bubble,
        {
          left: startX,
          bottom: 10,
          width: size,
          height: size,
          borderRadius: size / 2,
          opacity,
          transform: [{ translateY }, { translateX }, { scale }],
        },
      ]}
    >
      <View style={[styles.bubbleShine, { width: size * 0.35, height: size * 0.25 }]} />
    </Animated.View>
  );
};

// 水面波光
const WaterSurface = () => {
  const wave1 = useRef(new Animated.Value(0)).current;
  const wave2 = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.timing(wave1, {
        toValue: 1,
        duration: 3000,
        easing: Easing.inOut(Easing.sin),
        useNativeDriver: true,
      })
    ).start();

    Animated.loop(
      Animated.timing(wave2, {
        toValue: 1,
        duration: 2500,
        easing: Easing.inOut(Easing.sin),
        useNativeDriver: true,
      })
    ).start();
  }, []);

  const translateX1 = wave1.interpolate({
    inputRange: [0, 1],
    outputRange: [0, width],
  });

  const translateX2 = wave2.interpolate({
    inputRange: [0, 1],
    outputRange: [width, 0],
  });

  return (
    <View style={styles.waterSurfaceContainer}>
      <Animated.View style={[styles.waveLine, { transform: [{ translateX: translateX1 }] }]} />
      <Animated.View style={[styles.waveLine, styles.waveLine2, { transform: [{ translateX: translateX2 }] }]} />
      <View style={styles.surfaceGradient} />
    </View>
  );
};

// 池底装饰
const PondBottom = () => {
  return (
    <View style={styles.pondBottom}>
      {/* 石子 */}
      {Array.from({ length: 12 }).map((_, i) => (
        <View
          key={i}
          style={[
            styles.pebble,
            {
              left: i * (width / 12) + Math.random() * 20,
              width: 8 + Math.random() * 12,
              height: 4 + Math.random() * 6,
              backgroundColor: i % 3 === 0 ? '#5A6B5A' : i % 3 === 1 ? '#6B7B6B' : '#4A5A4A',
              borderRadius: 4,
            }
          ]}
        />
      ))}
      {/* 水草 */}
      <View style={[styles.seaweed, { left: width * 0.15 }]} />
      <View style={[styles.seaweed, { left: width * 0.85 }]} />
    </View>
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
      count = Math.min(4, Math.max(2, Math.floor(totalStaked / 30)));
      normalCount = count;
    } else if (totalStaked < 1000) {
      count = Math.min(8, Math.max(5, Math.floor(totalStaked / 120)));
      normalCount = Math.floor(count * 0.7);
      goldenCount = count - normalCount;
    } else if (totalStaked < 5000) {
      count = Math.min(12, Math.max(8, Math.floor(totalStaked / 400)));
      normalCount = Math.floor(count * 0.5);
      goldenCount = Math.floor(count * 0.35);
      rainbowCount = count - normalCount - goldenCount;
    } else {
      count = Math.min(15, Math.max(10, Math.floor(totalStaked / 600)));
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
    const margin = 50;

    // 普通虾
    for (let i = 0; i < types.normal; i++) {
      positions.push({
        x: margin + Math.random() * (width - margin * 2),
        y: 70 + Math.random() * (POND_HEIGHT - 140),
        type: 'normal',
        size: 30 + Math.random() * 8,
      });
    }

    // 金色虾
    for (let i = 0; i < types.golden; i++) {
      positions.push({
        x: margin + Math.random() * (width - margin * 2),
        y: 60 + Math.random() * (POND_HEIGHT - 120),
        type: 'golden',
        size: 35 + Math.random() * 6,
      });
    }

    // 彩虹虾
    for (let i = 0; i < types.rainbow; i++) {
      positions.push({
        x: margin + Math.random() * (width - margin * 2),
        y: 50 + Math.random() * (POND_HEIGHT - 100),
        type: 'rainbow',
        size: 38 + Math.random() * 6,
      });
    }

    return positions;
  }, [shrimpConfig]);

  // 生成气泡
  const bubbles = useMemo(() => {
    const count = isActive ? 6 : 2;
    return Array.from({ length: count }, (_, i) => ({
      id: i,
      x: 40 + Math.random() * (width - 80),
      delay: i * 800 + Math.random() * 600,
      size: 5 + Math.random() * 6,
    }));
  }, [isActive]);

  return (
    <View style={styles.container}>
      {/* 水面波光效果 */}
      <WaterSurface />

      {/* 水体背景 - 自然渐变 */}
      <View style={styles.waterBody}>
        <View style={styles.waterGradient} />
      </View>

      {/* 池底 */}
      <PondBottom />

      {/* 虾群 */}
      {shrimpPositions.map((pos, index) => (
        <RealisticShrimp
          key={index}
          id={index}
          type={pos.type}
          size={pos.size}
          startX={pos.x}
          startY={pos.y}
          delay={index * 150 + Math.random() * 100}
          isActive={isActive}
        />
      ))}

      {/* 气泡 */}
      {bubbles.map((bubble) => (
        <Bubble
          key={bubble.id}
          startX={bubble.x}
          delay={bubble.delay}
          size={bubble.size}
        />
      ))}

      {/* 空状态提示 */}
      {totalStaked <= 0 && (
        <View style={styles.emptyHint}>
          <View style={styles.emptyIcon}>
            <View style={styles.emptyShrimpIcon} />
          </View>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    height: POND_HEIGHT,
    overflow: 'hidden',
    borderRadius: 16,
    backgroundColor: '#0A2A35',
    borderWidth: 1,
    borderColor: 'rgba(64, 180, 229, 0.15)',
  },

  // 水面效果
  waterSurfaceContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 30,
    zIndex: 10,
    overflow: 'hidden',
  },
  waveLine: {
    position: 'absolute',
    top: 8,
    width: width * 2,
    height: 2,
    backgroundColor: 'rgba(64, 180, 229, 0.2)',
  },
  waveLine2: {
    top: 15,
    backgroundColor: 'rgba(64, 180, 229, 0.12)',
  },
  surfaceGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 30,
    backgroundColor: 'rgba(64, 180, 229, 0.08)',
  },

  // 水体
  waterBody: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  waterGradient: {
    flex: 1,
    backgroundColor: '#0D3545',
    // 与页面黑色背景更协调的深蓝色
  },

  // 池底
  pondBottom: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 25,
    backgroundColor: 'rgba(20, 40, 50, 0.7)',
  },
  pebble: {
    position: 'absolute',
    bottom: 5,
  },
  seaweed: {
    position: 'absolute',
    bottom: 0,
    width: 3,
    height: 35,
    backgroundColor: '#1A4535',
    borderRadius: 2,
    opacity: 0.6,
  },

  // 虾样式
  shrimpContainer: {
    position: 'absolute',
  },
  shrimpBody: {
    position: 'absolute',
    left: 0,
    top: 0,
  },
  bodySegment: {
    position: 'relative',
  },
  stripe: {
    position: 'absolute',
    top: 2,
    bottom: 2,
    width: 1.5,
    borderRadius: 1,
  },
  underbelly: {
    position: 'absolute',
    bottom: 2,
    left: 5,
    height: 4,
    borderRadius: 2,
  },
  shrimpTail: {
    position: 'absolute',
    top: 5,
  },
  tailFan: {
    borderRadius: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tailLine: {
    position: 'absolute',
    width: 1,
    opacity: 0.4,
  },
  shrimpHead: {
    position: 'absolute',
    left: -5,
    top: 3,
  },
  headHighlight: {
    position: 'absolute',
    top: 3,
    left: 5,
    width: 10,
    height: 6,
    borderRadius: 3,
    opacity: 0.5,
  },
  eye: {
    position: 'absolute',
    top: 2,
    left: 6,
  },
  eyeShine: {
    position: 'absolute',
    top: 1,
    left: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    borderRadius: 2,
  },
  antenna: {
    position: 'absolute',
    top: -4,
    left: 2,
    height: 1,
    borderRadius: 0.5,
    transform: [{ rotate: '-20deg' }],
  },
  antenna2: {
    position: 'absolute',
    top: -3,
    left: 4,
    height: 0.8,
    borderRadius: 0.4,
    transform: [{ rotate: '-40deg' }],
  },
  legs: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
  },
  leg: {
    position: 'absolute',
    bottom: -3,
    width: 1.5,
    height: 5,
    borderRadius: 1,
    opacity: 0.6,
  },

  // 气泡样式
  bubble: {
    position: 'absolute',
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.4)',
  },
  bubbleShine: {
    position: 'absolute',
    top: 2,
    left: 2,
    backgroundColor: 'rgba(255, 255, 255, 0.6)',
    borderRadius: 4,
  },

  // 空状态
  emptyHint: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyShrimpIcon: {
    width: 40,
    height: 25,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    borderRadius: 12,
  },
});
