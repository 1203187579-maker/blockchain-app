import React, { useEffect, useRef, useMemo } from 'react';
import { View, StyleSheet, Dimensions, Animated, Easing } from 'react-native';

const { width, height } = Dimensions.get('window');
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

// 真实风格龙虾组件
const RealisticLobster: React.FC<LobsterProps> = ({ type, size, startX, startY, delay, isActive }) => {
  const translateX = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(0)).current;
  const bodyWave = useRef(new Animated.Value(0)).current;
  const tailWave = useRef(new Animated.Value(0)).current;
  const clawSwing = useRef(new Animated.Value(0)).current;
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
      Animated.timing(opacity, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
    ]).start();

    // 水平爬行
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

    // 垂直移动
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

    // 身体波动
    Animated.loop(
      Animated.sequence([
        Animated.timing(bodyWave, {
          toValue: 1,
          duration: 350,
          useNativeDriver: true,
        }),
        Animated.timing(bodyWave, {
          toValue: -1,
          duration: 350,
          useNativeDriver: true,
        }),
      ])
    ).start();

    // 尾部摆动
    Animated.loop(
      Animated.sequence([
        Animated.timing(tailWave, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(tailWave, {
          toValue: -1,
          duration: 300,
          useNativeDriver: true,
        }),
      ])
    ).start();

    // 钳子摆动
    Animated.loop(
      Animated.sequence([
        Animated.timing(clawSwing, {
          toValue: 1,
          duration: 400,
          useNativeDriver: true,
        }),
        Animated.timing(clawSwing, {
          toValue: -1,
          duration: 400,
          useNativeDriver: true,
        }),
      ])
    ).start();

    scaleX.setValue(direction === 1 ? 1 : -1);
  }, [isActive]);

  const tailRotate = tailWave.interpolate({
    inputRange: [-1, 0, 1],
    outputRange: ['-15deg', '0deg', '15deg'],
  });

  const leftClawRotate = clawSwing.interpolate({
    inputRange: [-1, 0, 1],
    outputRange: ['-12deg', '0deg', '12deg'],
  });

  const rightClawRotate = clawSwing.interpolate({
    inputRange: [-1, 0, 1],
    outputRange: ['12deg', '0deg', '-12deg'],
  });

  // 龙虾颜色 - 更真实
  const getColors = () => {
    switch (type) {
      case 'golden':
        return {
          body: '#D4742C',           // 金橙色甲壳
          bodyLight: '#E8A050',      // 浅色部分
          bodyDark: '#A85520',       // 深色纹理
          shell: '#C46825',          // 背壳
          belly: '#F5D5B0',          // 腹部
          claw: '#E8853A',           // 钳子
          clawDark: '#B85A18',       // 钳子深色
          eye: '#1A1A1A',
          spot: '#FFD700',           // 斑点
        };
      case 'rainbow':
        return {
          body: '#E84A5F',           // 红色龙虾
          bodyLight: '#FF7A8A',
          bodyDark: '#B83045',
          shell: '#D04055',
          belly: '#FFB8C0',
          claw: '#F06075',
          clawDark: '#C02838',
          eye: '#1A1A1A',
          spot: '#FFB6C1',
        };
      default:
        return {
          body: '#C54B24',           // 经典龙虾红橙色
          bodyLight: '#E07040',
          bodyDark: '#8A3010',
          shell: '#B04520',          // 背壳深色
          belly: '#F0C8A0',          // 腹部浅色
          claw: '#D86030',           // 钳子
          clawDark: '#A03510',       // 钳子深色
          eye: '#0A0A0A',
          spot: '#FF8040',
        };
    }
  };

  const colors = getColors();
  const scale = type === 'rainbow' ? 1.15 : type === 'golden' ? 1.08 : 1;
  const s = size * scale; // 实际尺寸

  if (!isActive) return null;

  return (
    <Animated.View
      style={[
        styles.lobsterContainer,
        {
          left: startX,
          top: startY,
          opacity,
          width: s * 3.2,
          height: s * 1.4,
          transform: [
            { translateX },
            { translateY },
            { scaleX },
          ],
        },
      ]}
    >
      {/* 龙虾尾巴 - 多节段 */}
      <Animated.View style={[
        styles.tailSection,
        {
          left: s * 1.8,
          top: s * 0.35,
          transform: [{ rotate: tailRotate }],
        }
      ]}>
        {/* 尾节1 */}
        <View style={[styles.tailSegment, { 
          width: s * 0.5, height: s * 0.35, 
          backgroundColor: colors.body,
          borderRadius: s * 0.15,
        }]} />
        {/* 尾节2 */}
        <View style={[styles.tailSegment2, { 
          width: s * 0.4, height: s * 0.3, 
          backgroundColor: colors.bodyLight,
          borderRadius: s * 0.12,
        }]} />
        {/* 尾扇 */}
        <View style={[styles.tailFan, { 
          width: s * 0.6, height: s * 0.5,
        }]}>
          <View style={[styles.fanPart, { backgroundColor: colors.bodyDark, transform: [{ rotate: '-20deg' }] }]} />
          <View style={[styles.fanPart, { backgroundColor: colors.body }]} />
          <View style={[styles.fanPart, { backgroundColor: colors.bodyDark, transform: [{ rotate: '20deg' }] }]} />
        </View>
      </Animated.View>

      {/* 龙虾身体 - 头胸甲 */}
      <View style={[
        styles.bodySection,
        {
          width: s * 1.8,
          height: s * 1.0,
        }
      ]}>
        {/* 主背壳 */}
        <View style={[
          styles.mainShell,
          {
            width: s * 1.8,
            height: s * 0.85,
            backgroundColor: colors.shell,
            borderRadius: s * 0.35,
          }
        ]}>
          {/* 背部纹理 */}
          <View style={[styles.shellRidge, { backgroundColor: colors.bodyDark, top: s * 0.15 }]} />
          <View style={[styles.shellRidge, { backgroundColor: colors.bodyDark, top: s * 0.35 }]} />
          <View style={[styles.shellRidge, { backgroundColor: colors.bodyDark, top: s * 0.55 }]} />
          {/* 高光 */}
          <View style={[styles.shellHighlight, { backgroundColor: colors.bodyLight }]} />
        </View>
        
        {/* 腹部 */}
        <View style={[
          styles.bellySection,
          {
            width: s * 1.5,
            backgroundColor: colors.belly,
            borderRadius: s * 0.2,
          }
        ]}>
          {/* 腹节纹理 */}
          <View style={[styles.bellyStripe, { backgroundColor: colors.body }]} />
          <View style={[styles.bellyStripe, { backgroundColor: colors.body, left: s * 0.3 }]} />
          <View style={[styles.bellyStripe, { backgroundColor: colors.body, left: s * 0.6 }]} />
          <View style={[styles.bellyStripe, { backgroundColor: colors.body, left: s * 0.9 }]} />
        </View>
      </View>

      {/* 左钳子 */}
      <Animated.View style={[
        styles.clawSection,
        {
          left: -s * 0.5,
          top: s * 0.1,
          transform: [{ rotate: leftClawRotate }],
        }
      ]}>
        {/* 钳臂 */}
        <View style={[
          styles.clawArm,
          {
            width: s * 0.5,
            height: s * 0.2,
            backgroundColor: colors.claw,
            borderRadius: s * 0.1,
          }
        ]} />
        {/* 钳子主体 */}
        <View style={[
          styles.clawMain,
          {
            width: s * 0.55,
            height: s * 0.45,
            backgroundColor: colors.claw,
            borderRadius: s * 0.15,
          }
        ]}>
          {/* 钳齿 */}
          <View style={[styles.clawTooth, { backgroundColor: colors.clawDark }]} />
          <View style={[styles.clawTooth, { backgroundColor: colors.clawDark, top: s * 0.12 }]} />
          <View style={[styles.clawTooth, { backgroundColor: colors.clawDark, top: s * 0.24 }]} />
        </View>
        {/* 钳子下半部 */}
        <View style={[
          styles.clawBottom,
          {
            width: s * 0.5,
            height: s * 0.35,
            backgroundColor: colors.clawDark,
            borderRadius: s * 0.12,
          }
        ]} />
      </Animated.View>

      {/* 右钳子 - 略小 */}
      <Animated.View style={[
        styles.clawSection,
        {
          left: -s * 0.45,
          top: s * 0.55,
          transform: [{ rotate: rightClawRotate }],
        }
      ]}>
        <View style={[
          styles.clawArm,
          {
            width: s * 0.4,
            height: s * 0.16,
            backgroundColor: colors.claw,
            borderRadius: s * 0.08,
          }
        ]} />
        <View style={[
          styles.clawMain,
          {
            width: s * 0.45,
            height: s * 0.38,
            backgroundColor: colors.claw,
            borderRadius: s * 0.12,
          }
        ]}>
          <View style={[styles.clawTooth, { backgroundColor: colors.clawDark }]} />
          <View style={[styles.clawTooth, { backgroundColor: colors.clawDark, top: s * 0.1 }]} />
        </View>
        <View style={[
          styles.clawBottom,
          {
            width: s * 0.4,
            height: s * 0.28,
            backgroundColor: colors.clawDark,
            borderRadius: s * 0.1,
          }
        ]} />
      </Animated.View>

      {/* 触须 */}
      <View style={[styles.antenna, { 
        width: s * 0.9, 
        backgroundColor: colors.bodyDark,
        top: s * 0.05,
        left: -s * 0.3,
      }]} />
      <View style={[styles.antenna, { 
        width: s * 0.7, 
        backgroundColor: colors.bodyDark,
        top: s * 0.12,
        left: -s * 0.2,
      }]} />

      {/* 眼睛 */}
      <View style={[styles.eyeStalk, { 
        left: -s * 0.1, 
        top: s * 0.1,
        backgroundColor: colors.bodyLight,
      }]}>
        <View style={[styles.eyeBall, { backgroundColor: colors.eye }]}>
          <View style={styles.eyeShine} />
        </View>
      </View>
      <View style={[styles.eyeStalk, { 
        left: -s * 0.05, 
        top: s * 0.22,
        backgroundColor: colors.bodyLight,
      }]}>
        <View style={[styles.eyeBall, { backgroundColor: colors.eye }]}>
          <View style={styles.eyeShine} />
        </View>
      </View>

      {/* 步足 */}
      <View style={styles.legs}>
        {[0, 0.18, 0.36, 0.54].map((pos, i) => (
          <View key={i} style={[
            styles.walkingLeg,
            {
              left: s * pos,
              backgroundColor: colors.bodyDark,
            }
          ]}>
            <View style={[styles.legSegment, { backgroundColor: colors.bodyDark }]} />
          </View>
        ))}
      </View>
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
                toValue: 10,
                duration: 1500,
                easing: Easing.inOut(Easing.sin),
                useNativeDriver: true,
              }),
              Animated.timing(translateX, {
                toValue: -10,
                duration: 1500,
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
  const opacity = useRef(new Animated.Value(0.6)).current;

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
          toValue: 0.6,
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

// 水面光斑
const LightRay = ({ x, delay }: { x: number; delay: number }) => {
  const opacity = useRef(new Animated.Value(0.15)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.delay(delay),
        Animated.timing(opacity, {
          toValue: 0.35,
          duration: 2000,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0.15,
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
          duration: 3000,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(sway, {
          toValue: -1,
          duration: 3000,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  const rotate = sway.interpolate({
    inputRange: [-1, 0, 1],
    outputRange: ['-8deg', '0deg', '8deg'],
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
      <View style={[styles.seaweedLeaf, { height: 25, bottom: 15 }]} />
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
      count = Math.min(3, Math.max(1, Math.floor(totalStaked / 40)));
      normalCount = count;
    } else if (totalStaked < 1000) {
      count = Math.min(5, Math.max(3, Math.floor(totalStaked / 200)));
      normalCount = Math.floor(count * 0.6);
      goldenCount = count - normalCount;
    } else if (totalStaked < 5000) {
      count = Math.min(7, Math.max(4, Math.floor(totalStaked / 600)));
      normalCount = Math.floor(count * 0.4);
      goldenCount = Math.floor(count * 0.4);
      rainbowCount = count - normalCount - goldenCount;
    } else {
      count = Math.min(9, Math.max(6, Math.floor(totalStaked / 800)));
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
    const margin = 70;

    for (let i = 0; i < types.normal; i++) {
      positions.push({
        x: margin + Math.random() * (width - margin * 2),
        y: 80 + Math.random() * (POND_HEIGHT - 160),
        type: 'normal',
        size: 45 + Math.random() * 10,
      });
    }

    for (let i = 0; i < types.golden; i++) {
      positions.push({
        x: margin + Math.random() * (width - margin * 2),
        y: 70 + Math.random() * (POND_HEIGHT - 140),
        type: 'golden',
        size: 50 + Math.random() * 8,
      });
    }

    for (let i = 0; i < types.rainbow; i++) {
      positions.push({
        x: margin + Math.random() * (width - margin * 2),
        y: 60 + Math.random() * (POND_HEIGHT - 120),
        type: 'rainbow',
        size: 55 + Math.random() * 8,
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
      delay: i * 700 + Math.random() * 500,
      size: 4 + Math.random() * 5,
    }));
  }, [isActive]);

  // 水波纹
  const ripples = useMemo(() => {
    return Array.from({ length: 4 }, (_, i) => ({
      id: i,
      delay: i * 1500,
      y: 40 + Math.random() * 60,
    }));
  }, []);

  // 光线
  const lightRays = useMemo(() => {
    return Array.from({ length: 5 }, (_, i) => ({
      id: i,
      x: 50 + i * (width / 5) + Math.random() * 40,
      delay: i * 400,
    }));
  }, []);

  // 水草
  const seaweeds = useMemo(() => {
    return Array.from({ length: 6 }, (_, i) => ({
      id: i,
      x: 20 + i * (width / 5) + Math.random() * 30,
      delay: i * 300,
    }));
  }, []);

  return (
    <View style={styles.container}>
      {/* 水体背景 - 无边框全水面 */}
      <View style={styles.waterBackground}>
        {/* 深水层 */}
        <View style={styles.deepWater} />
        {/* 中层水 */}
        <View style={styles.midWater} />
        {/* 浅层水 */}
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
        {Array.from({ length: 15 }).map((_, i) => (
          <View
            key={i}
            style={[
              styles.rock,
              {
                left: i * (width / 12) + Math.random() * 25,
                width: 12 + Math.random() * 16,
                height: 6 + Math.random() * 10,
                backgroundColor: i % 2 === 0 ? '#1A3D35' : '#153530',
              }
            ]}
          />
        ))}
      </View>

      {/* 龙虾 */}
      {lobsterPositions.map((pos, index) => (
        <RealisticLobster
          key={index}
          id={index}
          type={pos.type}
          size={pos.size}
          startX={pos.x}
          startY={pos.y}
          delay={index * 200 + Math.random() * 150}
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
          <View style={styles.emptyIcon}>
            <View style={styles.emptyLobster} />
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
    backgroundColor: 'transparent',
  },

  // 水体背景 - 多层次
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
    width: 3,
    height: 150,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    transform: [{ rotate: '15deg' }],
  },

  // 水波纹
  ripple: {
    position: 'absolute',
    width: 80,
    height: 40,
    borderRadius: 40,
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    backgroundColor: 'transparent',
  },

  // 水草
  seaweed: {
    position: 'absolute',
    bottom: 15,
    width: 8,
    height: 40,
    backgroundColor: '#1A4535',
    borderRadius: 4,
  },
  seaweedLeaf: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    width: 8,
    height: 35,
    backgroundColor: '#1A4535',
    borderRadius: 4,
    opacity: 0.8,
  },

  // 池底
  pondFloor: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 30,
    backgroundColor: '#0A1F1A',
  },
  rock: {
    position: 'absolute',
    bottom: 8,
    borderRadius: 6,
  },

  // 龙虾样式
  lobsterContainer: {
    position: 'absolute',
  },

  // 身体
  bodySection: {
    position: 'absolute',
    left: 0,
    top: 0,
  },
  mainShell: {
    position: 'relative',
  },
  shellRidge: {
    position: 'absolute',
    left: 8,
    right: 8,
    height: 1.5,
    borderRadius: 1,
    opacity: 0.4,
  },
  shellHighlight: {
    position: 'absolute',
    top: 5,
    left: 10,
    width: 15,
    height: 8,
    borderRadius: 4,
    opacity: 0.3,
  },
  bellySection: {
    position: 'absolute',
    bottom: 2,
    left: 8,
    height: 12,
  },
  bellyStripe: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 2,
    borderRadius: 1,
    opacity: 0.3,
  },

  // 尾巴
  tailSection: {
    position: 'absolute',
    flexDirection: 'row',
    alignItems: 'center',
  },
  tailSegment: {
    marginRight: -2,
  },
  tailSegment2: {
    marginRight: -2,
  },
  tailFan: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  fanPart: {
    width: 8,
    height: 20,
    borderRadius: 4,
    marginHorizontal: 1,
  },

  // 钳子
  clawSection: {
    position: 'absolute',
  },
  clawArm: {
    position: 'relative',
  },
  clawMain: {
    position: 'absolute',
    top: -8,
    left: 10,
  },
  clawTooth: {
    position: 'absolute',
    right: 3,
    width: 3,
    height: 4,
    borderRadius: 1,
  },
  clawBottom: {
    position: 'absolute',
    top: 5,
    left: 12,
  },

  // 触须
  antenna: {
    position: 'absolute',
    height: 1.5,
    borderRadius: 1,
    transform: [{ rotate: '-30deg' }],
  },

  // 眼睛
  eyeStalk: {
    position: 'absolute',
    width: 5,
    height: 8,
    borderRadius: 3,
  },
  eyeBall: {
    position: 'absolute',
    top: 1,
    left: 1,
    width: 4,
    height: 4,
    borderRadius: 2,
  },
  eyeShine: {
    position: 'absolute',
    top: 0.5,
    left: 0.5,
    width: 1.5,
    height: 1.5,
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    borderRadius: 1,
  },

  // 步足
  legs: {
    position: 'absolute',
    bottom: -5,
    left: 10,
    right: 20,
    height: 10,
  },
  walkingLeg: {
    position: 'absolute',
    bottom: 0,
    width: 2,
    height: 10,
    borderRadius: 1,
  },
  legSegment: {
    position: 'absolute',
    bottom: 0,
    width: 2,
    height: 6,
    borderRadius: 1,
    transform: [{ rotate: '30deg' }],
  },

  // 气泡
  bubble: {
    position: 'absolute',
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.25)',
  },
  bubbleShine: {
    position: 'absolute',
    top: 2,
    left: 2,
    backgroundColor: 'rgba(255, 255, 255, 0.5)',
    borderRadius: 3,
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
  emptyIcon: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyLobster: {
    width: 50,
    height: 30,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    borderRadius: 15,
  },
});
