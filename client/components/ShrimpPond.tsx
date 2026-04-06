import React, { useEffect, useRef, useMemo } from 'react';
import { View, StyleSheet, Dimensions, Animated, Easing, Image } from 'react-native';

const { width } = Dimensions.get('window');
const POND_HEIGHT = 300;

// 龙虾类型
type LobsterType = 'normal' | 'golden' | 'rainbow';

interface LobsterProps {
  id: number;
  type: LobsterType;
  size: number;
  startX: number;
  startY: number;
  delay: number;
  isActive: boolean;
}

// 使用图片的龙虾组件
const ImageLobster: React.FC<LobsterProps> = ({ type, size, startX, startY, delay, isActive }) => {
  const translateX = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(0)).current;
  const rotate = useRef(new Animated.Value(0)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  const scaleX = useRef(new Animated.Value(1)).current;
  
  const direction = useRef(Math.random() > 0.5 ? 1 : -1).current;
  const speed = useRef(5000 + Math.random() * 4000).current;
  const swimDistance = useRef(50 + Math.random() * 70).current;
  const verticalRange = useRef(12 + Math.random() * 20).current;

  useEffect(() => {
    if (!isActive) return;

    // 淡入
    Animated.sequence([
      Animated.delay(delay),
      Animated.spring(opacity, {
        toValue: 1,
        friction: 4,
        tension: 80,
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

    // 垂直浮动
    Animated.loop(
      Animated.sequence([
        Animated.timing(translateY, {
          toValue: -verticalRange,
          duration: 3000 + Math.random() * 1500,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(translateY, {
          toValue: verticalRange,
          duration: 3000 + Math.random() * 1500,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ])
    ).start();

    // 轻微摇摆
    Animated.loop(
      Animated.sequence([
        Animated.timing(rotate, {
          toValue: 1,
          duration: 600,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(rotate, {
          toValue: -1,
          duration: 600,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ])
    ).start();

    // 设置朝向
    scaleX.setValue(direction === 1 ? 1 : -1);
  }, [isActive]);

  const rotateValue = rotate.interpolate({
    inputRange: [-1, 0, 1],
    outputRange: ['-8deg', '0deg', '8deg'],
  });

  // 根据类型设置色调
  const getTint = () => {
    switch (type) {
      case 'golden':
        return '#FFD700';
      case 'rainbow':
        return '#FF69B4';
      default:
        return undefined;
    }
  };

  const actualSize = size * (type === 'rainbow' ? 1.15 : type === 'golden' ? 1.08 : 1);

  if (!isActive) return null;

  return (
    <Animated.View
      style={[
        styles.lobsterContainer,
        {
          left: startX,
          top: startY,
          opacity,
          width: actualSize * 1.6,
          height: actualSize * 1.2,
          transform: [
            { translateX },
            { translateY },
            { scaleX },
            { rotate: rotateValue },
          ],
        },
      ]}
    >
      <Image
        source={require('@/assets/lobster.png')}
        style={{
          width: actualSize * 1.6,
          height: actualSize * 1.2,
        }}
        tintColor={getTint()}
        resizeMode="contain"
      />
    </Animated.View>
  );
};

// 气泡
const Bubble = ({ x, delay, size }: { x: number; delay: number; size: number }) => {
  const translateY = useRef(new Animated.Value(0)).current;
  const translateX = useRef(new Animated.Value(0)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(0.5)).current;

  useEffect(() => {
    const duration = 6000 + Math.random() * 4000;
    
    Animated.loop(
      Animated.sequence([
        Animated.delay(delay),
        Animated.parallel([
          Animated.timing(translateY, {
            toValue: -POND_HEIGHT - 100,
            duration: duration,
            useNativeDriver: true,
          }),
          Animated.timing(opacity, {
            toValue: 0.5,
            duration: 500,
            useNativeDriver: true,
          }),
          Animated.timing(scale, {
            toValue: 1,
            duration: 800,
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
          duration: 500,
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
          left: x,
          bottom: 20,
          width: size,
          height: size,
          borderRadius: size / 2,
          opacity,
          transform: [{ translateY }, { translateX }, { scale }],
        },
      ]}
    >
      <View style={[styles.bubbleShine, { width: size * 0.3, height: size * 0.2 }]} />
    </Animated.View>
  );
};

// 水面波纹
const WaterRipple = ({ delay, y }: { delay: number; y: number }) => {
  const scale = useRef(new Animated.Value(0.3)).current;
  const opacity = useRef(new Animated.Value(0.5)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.delay(delay),
        Animated.parallel([
          Animated.timing(scale, {
            toValue: 2.5,
            duration: 3000,
            useNativeDriver: true,
          }),
          Animated.timing(opacity, {
            toValue: 0,
            duration: 3000,
            useNativeDriver: true,
          }),
        ]),
        Animated.timing(scale, {
          toValue: 0.3,
          duration: 0,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0.5,
          duration: 0,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  return (
    <Animated.View
      style={[
        styles.ripple,
        {
          top: y,
          opacity,
          transform: [{ scale }],
        },
      ]}
    />
  );
};

// 水面光线
const LightRay = ({ x, delay }: { x: number; delay: number }) => {
  const opacity = useRef(new Animated.Value(0.1)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.delay(delay),
        Animated.timing(opacity, {
          toValue: 0.25,
          duration: 2500,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0.1,
          duration: 2500,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  return (
    <Animated.View
      style={[
        styles.lightRay,
        {
          left: x,
          opacity,
        },
      ]}
    />
  );
};

// 水草
const Seaweed = ({ x, delay }: { x: number; delay: number }) => {
  const sway = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.delay(delay),
        Animated.timing(sway, {
          toValue: 1,
          duration: 3500,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(sway, {
          toValue: -1,
          duration: 3500,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  const rotate = sway.interpolate({
    inputRange: [-1, 0, 1],
    outputRange: ['-6deg', '0deg', '6deg'],
  });

  return (
    <Animated.View
      style={[
        styles.seaweed,
        {
          left: x,
          transform: [{ rotate }],
        },
      ]}
    >
      <View style={styles.seaweedLeaf} />
      <View style={[styles.seaweedLeaf, { height: 20, bottom: 12, opacity: 0.8 }]} />
    </Animated.View>
  );
};

interface ShrimpPondProps {
  totalStaked: number;
  dailyReward: number;
  isActive?: boolean;
  dailyRateDisplay?: string;
}

export default function ShrimpPond({ totalStaked, dailyReward, isActive = true, dailyRateDisplay }: ShrimpPondProps) {
  // 根据质押金额计算龙虾数量和类型
  const lobsterConfig = useMemo(() => {
    if (totalStaked <= 0) {
      return { count: 0, types: { normal: 0, golden: 0, rainbow: 0 } };
    }

    let count: number;
    let normalCount = 0;
    let goldenCount = 0;
    let rainbowCount = 0;

    if (totalStaked < 100) {
      count = Math.min(3, Math.max(1, Math.floor(totalStaked / 35)));
      normalCount = count;
    } else if (totalStaked < 1000) {
      count = Math.min(5, Math.max(3, Math.floor(totalStaked / 180)));
      normalCount = Math.floor(count * 0.6);
      goldenCount = count - normalCount;
    } else if (totalStaked < 5000) {
      count = Math.min(6, Math.max(4, Math.floor(totalStaked / 600)));
      normalCount = Math.floor(count * 0.4);
      goldenCount = Math.floor(count * 0.4);
      rainbowCount = count - normalCount - goldenCount;
    } else {
      count = Math.min(8, Math.max(5, Math.floor(totalStaked / 800)));
      normalCount = Math.floor(count * 0.3);
      goldenCount = Math.floor(count * 0.4);
      rainbowCount = count - normalCount - goldenCount;
    }

    return { count, types: { normal: normalCount, golden: goldenCount, rainbow: rainbowCount } };
  }, [totalStaked]);

  // 龙虾位置
  const lobsterPositions = useMemo(() => {
    const positions: Array<{ x: number; y: number; type: LobsterType; size: number }> = [];
    const { types } = lobsterConfig;
    const margin = 55;

    for (let i = 0; i < types.normal; i++) {
      positions.push({
        x: margin + Math.random() * (width - margin * 2),
        y: 65 + Math.random() * (POND_HEIGHT - 140),
        type: 'normal',
        size: 60 + Math.random() * 10,
      });
    }

    for (let i = 0; i < types.golden; i++) {
      positions.push({
        x: margin + Math.random() * (width - margin * 2),
        y: 55 + Math.random() * (POND_HEIGHT - 120),
        type: 'golden',
        size: 65 + Math.random() * 8,
      });
    }

    for (let i = 0; i < types.rainbow; i++) {
      positions.push({
        x: margin + Math.random() * (width - margin * 2),
        y: 45 + Math.random() * (POND_HEIGHT - 100),
        type: 'rainbow',
        size: 70 + Math.random() * 8,
      });
    }

    return positions;
  }, [lobsterConfig]);

  // 气泡
  const bubbles = useMemo(() => {
    const count = isActive ? 8 : 3;
    return Array.from({ length: count }, (_, i) => ({
      id: i,
      x: 30 + Math.random() * (width - 60),
      delay: i * 600 + Math.random() * 400,
      size: 4 + Math.random() * 5,
    }));
  }, [isActive]);

  // 水波纹
  const ripples = useMemo(() => {
    return Array.from({ length: 4 }, (_, i) => ({
      id: i,
      delay: i * 1200,
      y: 35 + Math.random() * 50,
    }));
  }, []);

  // 光线
  const lightRays = useMemo(() => {
    return Array.from({ length: 5 }, (_, i) => ({
      id: i,
      x: 40 + i * (width / 5) + Math.random() * 30,
      delay: i * 350,
    }));
  }, []);

  // 水草
  const seaweeds = useMemo(() => {
    return Array.from({ length: 6 }, (_, i) => ({
      id: i,
      x: 15 + i * (width / 5) + Math.random() * 25,
      delay: i * 280,
    }));
  }, []);

  return (
    <View style={styles.container}>
      {/* 水体背景 */}
      <View style={styles.waterBackground}>
        <View style={styles.deepWater} />
        <View style={styles.midWater} />
        <View style={styles.shallowWater} />
      </View>

      {/* 水面光线 */}
      {lightRays.map((ray) => (
        <LightRay key={ray.id} x={ray.x} delay={ray.delay} />
      ))}

      {/* 水波纹 */}
      {ripples.map((ripple) => (
        <WaterRipple key={ripple.id} delay={ripple.delay} y={ripple.y} />
      ))}

      {/* 水草 */}
      {seaweeds.map((seaweed) => (
        <Seaweed key={seaweed.id} x={seaweed.x} delay={seaweed.delay} />
      ))}

      {/* 池底 */}
      <View style={styles.pondFloor}>
        {Array.from({ length: 12 }).map((_, i) => (
          <View
            key={i}
            style={[
              styles.rock,
              {
                left: i * (width / 10) + Math.random() * 20,
                width: 10 + Math.random() * 14,
                height: 5 + Math.random() * 8,
                backgroundColor: i % 2 === 0 ? '#1A3D35' : '#153530',
              }
            ]}
          />
        ))}
      </View>

      {/* 龙虾 - 使用图片 */}
      {lobsterPositions.map((pos, index) => (
        <ImageLobster
          key={index}
          id={index}
          type={pos.type}
          size={pos.size}
          startX={pos.x}
          startY={pos.y}
          delay={index * 180 + Math.random() * 120}
          isActive={isActive}
        />
      ))}

      {/* 气泡 */}
      {bubbles.map((bubble) => (
        <Bubble
          key={bubble.id}
          x={bubble.x}
          delay={bubble.delay}
          size={bubble.size}
        />
      ))}

      {/* 空状态 */}
      {totalStaked <= 0 && (
        <View style={styles.emptyState}>
          <Image
            source={require('@/assets/lobster.png')}
            style={styles.emptyLobster}
            resizeMode="contain"
          />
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
    backgroundColor: 'transparent',
  },

  // 水体背景
  waterBackground: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  deepWater: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '60%',
    backgroundColor: '#0A2530',
  },
  midWater: {
    position: 'absolute',
    top: '20%',
    left: 0,
    right: 0,
    height: '50%',
    backgroundColor: '#0D3545',
  },
  shallowWater: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '35%',
    backgroundColor: '#104555',
  },

  // 光线
  lightRay: {
    position: 'absolute',
    top: 0,
    width: 2.5,
    height: 140,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    transform: [{ rotate: '15deg' }],
  },

  // 水波纹
  ripple: {
    position: 'absolute',
    width: 70,
    height: 35,
    borderRadius: 35,
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.18)',
    backgroundColor: 'transparent',
  },

  // 水草
  seaweed: {
    position: 'absolute',
    bottom: 12,
    width: 6,
    height: 32,
    backgroundColor: '#1A4535',
    borderRadius: 3,
  },
  seaweedLeaf: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    width: 6,
    height: 28,
    backgroundColor: '#1A4535',
    borderRadius: 3,
    opacity: 0.85,
  },

  // 池底
  pondFloor: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 25,
    backgroundColor: '#0A1F1A',
  },
  rock: {
    position: 'absolute',
    bottom: 6,
    borderRadius: 5,
  },

  // 龙虾样式
  lobsterContainer: {
    position: 'absolute',
  },
  lobsterImage: {
    // 动态设置
  },

  // 气泡
  bubble: {
    position: 'absolute',
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  bubbleShine: {
    position: 'absolute',
    top: 2,
    left: 2,
    backgroundColor: 'rgba(255, 255, 255, 0.45)',
    borderRadius: 2,
  },

  // 空状态
  emptyState: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyLobster: {
    width: 80,
    height: 60,
    opacity: 0.5,
  },
});
