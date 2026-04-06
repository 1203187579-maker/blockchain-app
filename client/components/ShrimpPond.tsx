import React, { useEffect, useRef, useMemo } from 'react';
import { View, StyleSheet, Dimensions, Animated, Easing } from 'react-native';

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

// 可爱卡通风格龙虾组件
const CuteLobster: React.FC<LobsterProps> = ({ type, size, startX, startY, delay, isActive }) => {
  const translateX = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(0)).current;
  const bodyBounce = useRef(new Animated.Value(0)).current;
  const clawSwing = useRef(new Animated.Value(0)).current;
  const tailWag = useRef(new Animated.Value(0)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  const scaleX = useRef(new Animated.Value(1)).current;
  
  const direction = useRef(Math.random() > 0.5 ? 1 : -1).current;
  const speed = useRef(4500 + Math.random() * 3500).current;
  const swimDistance = useRef(45 + Math.random() * 60).current;
  const verticalRange = useRef(10 + Math.random() * 18).current;

  useEffect(() => {
    if (!isActive) return;

    // 淡入 + 弹跳入场
    Animated.sequence([
      Animated.delay(delay),
      Animated.parallel([
        Animated.timing(opacity, {
          toValue: 1,
          duration: 500,
          useNativeDriver: true,
        }),
        Animated.spring(bodyBounce, {
          toValue: 1,
          friction: 3,
          tension: 100,
          useNativeDriver: true,
        }),
      ]),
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
          duration: 2800 + Math.random() * 1200,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(translateY, {
          toValue: verticalRange,
          duration: 2800 + Math.random() * 1200,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ])
    ).start();

    // 钳子摆动
    Animated.loop(
      Animated.sequence([
        Animated.timing(clawSwing, {
          toValue: 1,
          duration: 500,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(clawSwing, {
          toValue: -1,
          duration: 500,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ])
    ).start();

    // 尾巴摇摆
    Animated.loop(
      Animated.sequence([
        Animated.timing(tailWag, {
          toValue: 1,
          duration: 400,
          useNativeDriver: true,
        }),
        Animated.timing(tailWag, {
          toValue: -1,
          duration: 400,
          useNativeDriver: true,
        }),
      ])
    ).start();

    scaleX.setValue(direction === 1 ? 1 : -1);
  }, [isActive]);

  const leftClawRotate = clawSwing.interpolate({
    inputRange: [-1, 0, 1],
    outputRange: ['-15deg', '0deg', '15deg'],
  });

  const rightClawRotate = clawSwing.interpolate({
    inputRange: [-1, 0, 1],
    outputRange: ['15deg', '0deg', '-15deg'],
  });

  const tailRotate = tailWag.interpolate({
    inputRange: [-1, 0, 1],
    outputRange: ['-10deg', '0deg', '10deg'],
  });

  const bounceScale = bodyBounce.interpolate({
    inputRange: [0, 1],
    outputRange: [0.8, 1],
  });

  // 根据类型设置颜色
  const getColors = () => {
    switch (type) {
      case 'golden':
        return {
          body: '#FFAA40',           // 金橙色主体
          bodyLight: '#FFD080',      // 浅色高光
          bodyDark: '#E07020',       // 深色阴影
          shell: '#FF9030',          // 背壳
          spot: '#C05818',           // 斑点
          eye: '#2A1810',            // 眼球
          eyeWhite: '#FFFFFF',       // 眼白
          blush: 'rgba(255, 120, 80, 0.4)', // 腮红
          claw: '#FF9A35',           // 钳子
          clawDark: '#D06020',       // 钳子深色
        };
      case 'rainbow':
        return {
          body: '#FF7B8A',           // 粉红色主体
          bodyLight: '#FFB0BC',
          bodyDark: '#E05068',
          shell: '#FF6B7A',
          spot: '#C04058',
          eye: '#2A1810',
          eyeWhite: '#FFFFFF',
          blush: 'rgba(255, 100, 150, 0.4)',
          claw: '#FF8090',
          clawDark: '#D05068',
        };
      default:
        return {
          body: '#FF8C50',           // 暖橙色主体
          bodyLight: '#FFB880',      // 浅色高光
          bodyDark: '#E05828',       // 深色阴影
          shell: '#FF7A40',          // 背壳
          spot: '#C04820',           // 斑点
          eye: '#2A1810',            // 眼球
          eyeWhite: '#FFFFFF',       // 眼白
          blush: 'rgba(255, 100, 60, 0.35)', // 腮红
          claw: '#FF8045',           // 钳子
          clawDark: '#D04818',       // 钳子深色
        };
    }
  };

  const colors = getColors();
  const s = size; // 实际尺寸

  if (!isActive) return null;

  return (
    <Animated.View
      style={[
        styles.lobsterContainer,
        {
          left: startX,
          top: startY,
          opacity,
          width: s * 2.8,
          height: s * 2.2,
          transform: [
            { translateX },
            { translateY },
            { scaleX },
            { scale: bounceScale },
          ],
        },
      ]}
    >
      {/* 身体阴影 */}
      <View style={[styles.bodyShadow, { 
        width: s * 1.8, 
        height: s * 0.4,
        left: s * 0.5,
        top: s * 1.85,
      }]} />

      {/* 尾部/腹部 */}
      <Animated.View style={[
        styles.tailSection,
        {
          left: s * 1.5,
          top: s * 0.9,
          transform: [{ rotate: tailRotate }],
        }
      ]}>
        {/* 腹节 */}
        <View style={[styles.abdomen, { 
          width: s * 0.9, 
          height: s * 0.7,
          backgroundColor: colors.body,
        }]}>
          <View style={[styles.abSegment, { backgroundColor: colors.bodyDark, width: s * 0.85 }]} />
          <View style={[styles.abSegment, { backgroundColor: colors.bodyDark, width: s * 0.8, top: s * 0.2 }]} />
          <View style={[styles.abSegment, { backgroundColor: colors.bodyDark, width: s * 0.75, top: s * 0.4 }]} />
          {/* 高光 */}
          <View style={[styles.abHighlight, { backgroundColor: colors.bodyLight }]} />
        </View>
        {/* 尾扇 */}
        <View style={[styles.tailFan, { 
          width: s * 0.8, 
          height: s * 0.6,
          left: s * 0.05,
          top: s * 0.55,
        }]}>
          <View style={[styles.fanPiece, { backgroundColor: colors.bodyDark, left: 0, transform: [{ rotate: '-15deg' }] }]} />
          <View style={[styles.fanPiece, { backgroundColor: colors.bodyDark }]} />
          <View style={[styles.fanPiece, { backgroundColor: colors.bodyDark, right: 0, transform: [{ rotate: '15deg' }] }]} />
        </View>
      </Animated.View>

      {/* 头胸甲（身体主体） */}
      <View style={[
        styles.bodyMain,
        {
          width: s * 1.6,
          height: s * 1.3,
          backgroundColor: colors.body,
          borderRadius: s * 0.7,
        }
      ]}>
        {/* 背壳纹理 */}
        <View style={[styles.shellLine, { backgroundColor: colors.bodyDark, top: s * 0.35 }]} />
        <View style={[styles.shellLine, { backgroundColor: colors.bodyDark, top: s * 0.55 }]} />
        <View style={[styles.shellLine, { backgroundColor: colors.bodyDark, top: s * 0.75 }]} />
        
        {/* 身体斑点 */}
        <View style={[styles.bodySpot, { backgroundColor: colors.spot, left: s * 0.3, top: s * 0.4 }]} />
        <View style={[styles.bodySpot, { backgroundColor: colors.spot, left: s * 0.6, top: s * 0.5 }]} />
        <View style={[styles.bodySpot, { backgroundColor: colors.spot, left: s * 0.4, top: s * 0.7 }]} />
        <View style={[styles.bodySpotSmall, { backgroundColor: colors.spot, left: s * 0.75, top: s * 0.35 }]} />
        
        {/* 高光 */}
        <View style={[styles.bodyHighlight, { backgroundColor: colors.bodyLight }]} />
      </View>

      {/* 头部 */}
      <View style={[
        styles.head,
        {
          width: s * 1.2,
          height: s * 1.0,
          backgroundColor: colors.body,
          borderRadius: s * 0.55,
        }
      ]}>
        {/* 脸颊斑点 */}
        <View style={[styles.faceSpot, { backgroundColor: colors.spot, left: s * 0.12, top: s * 0.5 }]} />
        <View style={[styles.faceSpot, { backgroundColor: colors.spot, right: s * 0.12, top: s * 0.5 }]} />
        <View style={[styles.faceSpotSmall, { backgroundColor: colors.spot, left: s * 0.2, top: s * 0.7 }]} />
        <View style={[styles.faceSpotSmall, { backgroundColor: colors.spot, right: s * 0.2, top: s * 0.7 }]} />

        {/* 左眼 */}
        <View style={[styles.eyeContainer, { left: s * 0.1, top: s * 0.15 }]}>
          <View style={[styles.eyeWhite, { backgroundColor: colors.eyeWhite }]}>
            <View style={[styles.eyePupil, { backgroundColor: colors.eye }]}>
              <View style={styles.eyeHighlight} />
              <View style={styles.eyeHighlightSmall} />
            </View>
          </View>
          {/* 腮红 */}
          <View style={[styles.blush, { backgroundColor: colors.blush }]} />
        </View>

        {/* 右眼 */}
        <View style={[styles.eyeContainer, { right: s * 0.1, top: s * 0.15 }]}>
          <View style={[styles.eyeWhite, { backgroundColor: colors.eyeWhite }]}>
            <View style={[styles.eyePupil, { backgroundColor: colors.eye }]}>
              <View style={styles.eyeHighlight} />
              <View style={styles.eyeHighlightSmall} />
            </View>
          </View>
          {/* 腮红 */}
          <View style={[styles.blush, { backgroundColor: colors.blush }]} />
        </View>

        {/* 微笑嘴巴 */}
        <View style={[styles.mouth, { borderTopColor: colors.bodyDark }]} />

        {/* 额剑（头顶小触须） */}
        <View style={[styles.rostrum, { left: s * 0.35, backgroundColor: colors.bodyDark }]} />
        <View style={[styles.rostrum, { left: s * 0.45, backgroundColor: colors.bodyDark }]} />
        <View style={[styles.rostrum, { right: s * 0.35, backgroundColor: colors.bodyDark }]} />
        <View style={[styles.rostrum, { right: s * 0.45, backgroundColor: colors.bodyDark }]} />

        {/* 长触须 */}
        <View style={[styles.antenna, { left: s * 0.15, backgroundColor: colors.bodyDark }]} />
        <View style={[styles.antennaRight, { right: s * 0.15, backgroundColor: colors.bodyDark }]} />
      </View>

      {/* 左钳子 */}
      <Animated.View style={[
        styles.clawSection,
        {
          left: -s * 0.15,
          top: s * 0.4,
          transform: [{ rotate: leftClawRotate }],
        }
      ]}>
        {/* 钳臂 */}
        <View style={[styles.clawArm, { backgroundColor: colors.claw }]}>
          <View style={[styles.clawJoint, { backgroundColor: colors.bodyDark }]} />
        </View>
        <View style={[styles.clawArm2, { backgroundColor: colors.claw }]}>
          <View style={[styles.clawJoint, { backgroundColor: colors.bodyDark }]} />
        </View>
        {/* 钳子主体 */}
        <View style={[styles.clawBody, { backgroundColor: colors.claw, width: s * 0.6, height: s * 0.5 }]}>
          {/* 钳齿 */}
          <View style={[styles.clawTooth, { backgroundColor: colors.clawDark, top: s * 0.05 }]} />
          <View style={[styles.clawTooth, { backgroundColor: colors.clawDark, top: s * 0.15 }]} />
          <View style={[styles.clawTooth, { backgroundColor: colors.clawDark, top: s * 0.25 }]} />
          {/* 斑点 */}
          <View style={[styles.clawSpot, { backgroundColor: colors.spot, top: s * 0.08, left: s * 0.15 }]} />
          <View style={[styles.clawSpot, { backgroundColor: colors.spot, top: s * 0.2, left: s * 0.3 }]} />
          <View style={[styles.clawSpot, { backgroundColor: colors.spot, top: s * 0.32, left: s * 0.2 }]} />
          {/* 高光 */}
          <View style={[styles.clawHighlight, { backgroundColor: colors.bodyLight }]} />
        </View>
        {/* 钳子下半部 */}
        <View style={[styles.clawLower, { backgroundColor: colors.clawDark, width: s * 0.55, height: s * 0.35 }]}>
          <View style={[styles.clawToothLower, { backgroundColor: colors.bodyDark }]} />
        </View>
      </Animated.View>

      {/* 右钳子 - 略小 */}
      <Animated.View style={[
        styles.clawSection,
        {
          right: -s * 0.1,
          top: s * 0.5,
          transform: [{ rotate: rightClawRotate }],
        }
      ]}>
        <View style={[styles.clawArm, { backgroundColor: colors.claw }]}>
          <View style={[styles.clawJoint, { backgroundColor: colors.bodyDark }]} />
        </View>
        <View style={[styles.clawArm2, { backgroundColor: colors.claw }]}>
          <View style={[styles.clawJoint, { backgroundColor: colors.bodyDark }]} />
        </View>
        <View style={[styles.clawBody, { backgroundColor: colors.claw, width: s * 0.52, height: s * 0.43 }]}>
          <View style={[styles.clawTooth, { backgroundColor: colors.clawDark, top: s * 0.05 }]} />
          <View style={[styles.clawTooth, { backgroundColor: colors.clawDark, top: s * 0.13 }]} />
          <View style={[styles.clawSpot, { backgroundColor: colors.spot, top: s * 0.08, left: s * 0.12 }]} />
          <View style={[styles.clawSpot, { backgroundColor: colors.spot, top: s * 0.2, left: s * 0.25 }]} />
          <View style={[styles.clawHighlight, { backgroundColor: colors.bodyLight, width: s * 0.12 }]} />
        </View>
        <View style={[styles.clawLower, { backgroundColor: colors.clawDark, width: s * 0.48, height: s * 0.3 }]}>
          <View style={[styles.clawToothLower, { backgroundColor: colors.bodyDark }]} />
        </View>
      </Animated.View>

      {/* 步足 - 左侧 */}
      <View style={styles.legsLeft}>
        {[0.25, 0.45, 0.65].map((pos, i) => (
          <View key={i} style={[
            styles.leg,
            {
              left: s * pos,
              backgroundColor: colors.body,
            }
          ]}>
            <View style={[styles.legSegment, { backgroundColor: colors.bodyDark }]} />
            <View style={[styles.legTip, { backgroundColor: colors.bodyDark }]} />
          </View>
        ))}
      </View>

      {/* 步足 - 右侧 */}
      <View style={styles.legsRight}>
        {[0.25, 0.45, 0.65].map((pos, i) => (
          <View key={i} style={[
            styles.leg,
            {
              left: s * pos,
              backgroundColor: colors.body,
            }
          ]}>
            <View style={[styles.legSegment, { backgroundColor: colors.bodyDark }]} />
            <View style={[styles.legTip, { backgroundColor: colors.bodyDark }]} />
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
    const margin = 60;

    for (let i = 0; i < types.normal; i++) {
      positions.push({
        x: margin + Math.random() * (width - margin * 2),
        y: 70 + Math.random() * (POND_HEIGHT - 150),
        type: 'normal',
        size: 55 + Math.random() * 8,
      });
    }

    for (let i = 0; i < types.golden; i++) {
      positions.push({
        x: margin + Math.random() * (width - margin * 2),
        y: 60 + Math.random() * (POND_HEIGHT - 130),
        type: 'golden',
        size: 60 + Math.random() * 6,
      });
    }

    for (let i = 0; i < types.rainbow; i++) {
      positions.push({
        x: margin + Math.random() * (width - margin * 2),
        y: 50 + Math.random() * (POND_HEIGHT - 110),
        type: 'rainbow',
        size: 65 + Math.random() * 6,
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

      {/* 龙虾 */}
      {lobsterPositions.map((pos, index) => (
        <CuteLobster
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

  // 身体阴影
  bodyShadow: {
    position: 'absolute',
    backgroundColor: 'rgba(0, 0, 0, 0.15)',
    borderRadius: 999,
  },

  // 尾部
  tailSection: {
    position: 'absolute',
  },
  abdomen: {
    borderRadius: 15,
    position: 'relative',
  },
  abSegment: {
    position: 'absolute',
    left: 0,
    height: 2,
    borderRadius: 1,
  },
  abHighlight: {
    position: 'absolute',
    top: 4,
    left: 8,
    width: 10,
    height: 5,
    borderRadius: 3,
    opacity: 0.6,
  },
  tailFan: {
    position: 'absolute',
    flexDirection: 'row',
    justifyContent: 'center',
  },
  fanPiece: {
    width: 10,
    height: 18,
    borderRadius: 5,
    marginHorizontal: 1,
  },

  // 身体主体
  bodyMain: {
    position: 'absolute',
    left: 0,
    top: 0,
  },
  shellLine: {
    position: 'absolute',
    left: 8,
    right: 8,
    height: 1.5,
    borderRadius: 1,
    opacity: 0.35,
  },
  bodySpot: {
    position: 'absolute',
    width: 5,
    height: 5,
    borderRadius: 3,
  },
  bodySpotSmall: {
    position: 'absolute',
    width: 3.5,
    height: 3.5,
    borderRadius: 2,
  },
  bodyHighlight: {
    position: 'absolute',
    top: 6,
    left: 12,
    width: 14,
    height: 8,
    borderRadius: 4,
    opacity: 0.5,
  },

  // 头部
  head: {
    position: 'absolute',
    left: -5,
    top: -8,
  },
  faceSpot: {
    position: 'absolute',
    width: 4,
    height: 4,
    borderRadius: 2,
  },
  faceSpotSmall: {
    position: 'absolute',
    width: 3,
    height: 3,
    borderRadius: 1.5,
  },
  eyeContainer: {
    position: 'absolute',
  },
  eyeWhite: {
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  eyePupil: {
    width: 12,
    height: 12,
    borderRadius: 6,
    position: 'relative',
  },
  eyeHighlight: {
    position: 'absolute',
    top: 1.5,
    left: 1.5,
    width: 4,
    height: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderRadius: 2,
  },
  eyeHighlightSmall: {
    position: 'absolute',
    top: 4,
    left: 5,
    width: 2,
    height: 2,
    backgroundColor: 'rgba(255, 255, 255, 0.7)',
    borderRadius: 1,
  },
  blush: {
    position: 'absolute',
    bottom: -8,
    left: -2,
    width: 18,
    height: 10,
    borderRadius: 5,
  },
  mouth: {
    position: 'absolute',
    bottom: 12,
    left: '50%',
    marginLeft: -5,
    width: 10,
    height: 5,
    borderLeftWidth: 2,
    borderRightWidth: 2,
    borderTopWidth: 2,
    borderStyle: 'solid',
    borderBottomWidth: 0,
    borderRadius: 8,
  },
  rostrum: {
    position: 'absolute',
    top: -3,
    width: 3,
    height: 6,
    borderRadius: 2,
  },
  antenna: {
    position: 'absolute',
    top: -8,
    left: 8,
    width: 2,
    height: 25,
    borderRadius: 1,
    transform: [{ rotate: '-25deg' }],
  },
  antennaRight: {
    position: 'absolute',
    top: -8,
    right: 8,
    width: 2,
    height: 25,
    borderRadius: 1,
    transform: [{ rotate: '25deg' }],
  },

  // 钳子
  clawSection: {
    position: 'absolute',
  },
  clawArm: {
    width: 14,
    height: 8,
    borderRadius: 4,
    position: 'relative',
  },
  clawArm2: {
    width: 12,
    height: 6,
    borderRadius: 3,
    marginTop: -2,
    marginLeft: 3,
  },
  clawJoint: {
    position: 'absolute',
    right: 2,
    top: 2,
    width: 3,
    height: 3,
    borderRadius: 2,
    opacity: 0.5,
  },
  clawBody: {
    position: 'absolute',
    top: -5,
    left: 12,
    borderRadius: 12,
    overflow: 'hidden',
  },
  clawTooth: {
    position: 'absolute',
    right: 3,
    width: 4,
    height: 5,
    borderRadius: 2,
  },
  clawSpot: {
    position: 'absolute',
    width: 4,
    height: 4,
    borderRadius: 2,
  },
  clawHighlight: {
    position: 'absolute',
    top: 5,
    left: 6,
    width: 14,
    height: 8,
    borderRadius: 4,
    opacity: 0.5,
  },
  clawLower: {
    position: 'absolute',
    top: 8,
    left: 14,
    borderRadius: 10,
  },
  clawToothLower: {
    position: 'absolute',
    left: 3,
    top: 2,
    width: 3,
    height: 4,
    borderRadius: 2,
  },

  // 步足
  legsLeft: {
    position: 'absolute',
    left: 5,
    bottom: 5,
    width: 30,
    height: 15,
  },
  legsRight: {
    position: 'absolute',
    right: 5,
    bottom: 5,
    width: 30,
    height: 15,
  },
  leg: {
    position: 'absolute',
    bottom: 0,
    width: 2.5,
    height: 12,
    borderRadius: 1,
  },
  legSegment: {
    position: 'absolute',
    bottom: 0,
    width: 2,
    height: 6,
    borderRadius: 1,
    transform: [{ rotate: '35deg' }],
  },
  legTip: {
    position: 'absolute',
    bottom: -2,
    left: 0,
    width: 2,
    height: 4,
    borderRadius: 1,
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
  emptyIcon: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyLobster: {
    width: 45,
    height: 28,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    borderRadius: 14,
  },
});
