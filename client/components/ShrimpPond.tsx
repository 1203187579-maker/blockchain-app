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

// 精致卡通龙虾组件
const CuteLobster: React.FC<LobsterProps> = ({ type, size, startX, startY, delay, isActive }) => {
  const translateX = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(0)).current;
  const bodyRotate = useRef(new Animated.Value(0)).current;
  const leftClawSwing = useRef(new Animated.Value(0)).current;
  const rightClawSwing = useRef(new Animated.Value(0)).current;
  const tailWag = useRef(new Animated.Value(0)).current;
  const antennaWave = useRef(new Animated.Value(0)).current;
  const bounce = useRef(new Animated.Value(0)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  const scaleX = useRef(new Animated.Value(1)).current;
  
  const direction = useRef(Math.random() > 0.5 ? 1 : -1).current;
  const speed = useRef(5000 + Math.random() * 4000).current;
  const swimDistance = useRef(45 + Math.random() * 55).current;
  const verticalRange = useRef(15 + Math.random() * 18).current;

  useEffect(() => {
    if (!isActive) return;

    // 弹跳入场
    Animated.sequence([
      Animated.delay(delay),
      Animated.parallel([
        Animated.timing(opacity, {
          toValue: 1,
          duration: 400,
          useNativeDriver: true,
        }),
        Animated.spring(bounce, {
          toValue: 1,
          friction: 4,
          tension: 100,
          useNativeDriver: true,
        }),
      ]),
    ]).start();

    // 游动 - 水平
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

    // 游动 - 垂直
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

    // 身体摇摆
    Animated.loop(
      Animated.sequence([
        Animated.timing(bodyRotate, {
          toValue: 1,
          duration: 800,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(bodyRotate, {
          toValue: -1,
          duration: 800,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ])
    ).start();

    // 左钳摆动
    Animated.loop(
      Animated.sequence([
        Animated.timing(leftClawSwing, {
          toValue: 1,
          duration: 450,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(leftClawSwing, {
          toValue: -1,
          duration: 450,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ])
    ).start();

    // 右钳摆动（错开）
    Animated.loop(
      Animated.sequence([
        Animated.delay(200),
        Animated.timing(rightClawSwing, {
          toValue: 1,
          duration: 500,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(rightClawSwing, {
          toValue: -1,
          duration: 500,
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
          duration: 350,
          useNativeDriver: true,
        }),
        Animated.timing(tailWag, {
          toValue: -1,
          duration: 350,
          useNativeDriver: true,
        }),
      ])
    ).start();

    // 触须飘动
    Animated.loop(
      Animated.sequence([
        Animated.timing(antennaWave, {
          toValue: 1,
          duration: 600,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(antennaWave, {
          toValue: -1,
          duration: 600,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ])
    ).start();

    scaleX.setValue(direction === 1 ? 1 : -1);
  }, [isActive]);

  const bodyRotateDeg = bodyRotate.interpolate({
    inputRange: [-1, 0, 1],
    outputRange: ['-6deg', '0deg', '6deg'],
  });

  const leftClawRotate = leftClawSwing.interpolate({
    inputRange: [-1, 0, 1],
    outputRange: ['-18deg', '0deg', '18deg'],
  });

  const rightClawRotate = rightClawSwing.interpolate({
    inputRange: [-1, 0, 1],
    outputRange: ['18deg', '0deg', '-18deg'],
  });

  const tailRotate = tailWag.interpolate({
    inputRange: [-1, 0, 1],
    outputRange: ['-12deg', '0deg', '12deg'],
  });

  const antennaRotate = antennaWave.interpolate({
    inputRange: [-1, 0, 1],
    outputRange: ['-8deg', '0deg', '8deg'],
  });

  const bounceScale = bounce.interpolate({
    inputRange: [0, 1],
    outputRange: [0.7, 1],
  });

  // 颜色配置
  const getColors = () => {
    switch (type) {
      case 'golden':
        return {
          main: '#FFB347',       // 主体橙黄
          light: '#FFD993',      // 高光
          dark: '#E89530',       // 阴影
          shell: '#FFA500',      // 背壳
          spot: '#D47B1A',       // 斑点
          claw: '#FFAA33',       // 钳子
          clawDark: '#CC7700',   // 钳子深
          eye: '#2B1B0F',        // 眼球
        };
      case 'rainbow':
        return {
          main: '#FF8FA3',       // 粉色
          light: '#FFB8C8',
          dark: '#E86B85',
          shell: '#FF758C',
          spot: '#C94A64',
          claw: '#FF8A9E',
          clawDark: '#D45A72',
          eye: '#2B1B0F',
        };
      default:
        return {
          main: '#FF8C5A',       // 暖橙色
          light: '#FFB88C',
          dark: '#E06830',
          shell: '#FF7840',
          spot: '#C84A18',
          claw: '#FF8040',
          clawDark: '#CC5018',
          eye: '#2B1B0F',
        };
    }
  };

  const colors = getColors();
  const s = size;

  if (!isActive) return null;

  return (
    <Animated.View
      style={[
        styles.lobster,
        {
          left: startX,
          top: startY,
          width: s * 2.4,
          height: s * 1.8,
          opacity,
          transform: [
            { translateX },
            { translateY },
            { scaleX },
            { scale: bounceScale },
            { rotate: bodyRotateDeg },
          ],
        },
      ]}
    >
      {/* 尾部 */}
      <Animated.View style={[
        styles.tailWrap,
        { 
          left: s * 1.4, 
          top: s * 0.55,
          transform: [{ rotate: tailRotate }]
        }
      ]}>
        {/* 尾节 */}
        <View style={[styles.tailSegment, { backgroundColor: colors.main, width: s * 0.5, height: s * 0.35 }]}>
          <View style={[styles.tailHighlight, { backgroundColor: colors.light, width: s * 0.2 }]} />
        </View>
        <View style={[styles.tailSegment2, { backgroundColor: colors.dark, width: s * 0.4, height: s * 0.3 }]}>
          <View style={[styles.tailHighlight, { backgroundColor: colors.light, width: s * 0.15 }]} />
        </View>
        {/* 尾扇 */}
        <View style={styles.tailFan}>
          <View style={[styles.fan, { backgroundColor: colors.dark, transform: [{ rotate: '-20deg' }] }]} />
          <View style={[styles.fan, { backgroundColor: colors.dark }]} />
          <View style={[styles.fan, { backgroundColor: colors.dark, transform: [{ rotate: '20deg' }] }]} />
        </View>
      </Animated.View>

      {/* 身体 */}
      <View style={[styles.body, { width: s * 1.4, height: s * 1.1, backgroundColor: colors.main, borderRadius: s * 0.55 }]}>
        {/* 背壳条纹 */}
        <View style={[styles.shellLine, { backgroundColor: colors.dark, top: s * 0.25, width: s * 1.2 }]} />
        <View style={[styles.shellLine, { backgroundColor: colors.dark, top: s * 0.45, width: s * 1.1 }]} />
        <View style={[styles.shellLine, { backgroundColor: colors.dark, top: s * 0.65, width: s * 1.0 }]} />
        {/* 斑点 */}
        <View style={[styles.spot, { backgroundColor: colors.spot, left: s * 0.2, top: s * 0.35, width: s * 0.06, height: s * 0.06 }]} />
        <View style={[styles.spot, { backgroundColor: colors.spot, left: s * 0.5, top: s * 0.45, width: s * 0.05, height: s * 0.05 }]} />
        <View style={[styles.spot, { backgroundColor: colors.spot, left: s * 0.35, top: s * 0.6, width: s * 0.04, height: s * 0.04 }]} />
        <View style={[styles.spot, { backgroundColor: colors.spot, left: s * 0.65, top: s * 0.55, width: s * 0.05, height: s * 0.05 }]} />
        {/* 高光 */}
        <View style={[styles.bodyHighlight, { backgroundColor: colors.light, width: s * 0.25, height: s * 0.12 }]} />
      </View>

      {/* 头部 */}
      <View style={[styles.head, { width: s * 1.1, height: s * 0.95, backgroundColor: colors.main, borderRadius: s * 0.5 }]}>
        {/* 脸颊斑点 */}
        <View style={[styles.faceSpot, { backgroundColor: colors.spot, left: s * 0.1, top: s * 0.45 }]} />
        <View style={[styles.faceSpot, { backgroundColor: colors.spot, right: s * 0.1, top: s * 0.45 }]} />
        
        {/* 左眼 */}
        <View style={[styles.eyeWrap, { left: s * 0.08, top: s * 0.12 }]}>
          <View style={[styles.eyeWhite, { width: s * 0.28, height: s * 0.28, borderRadius: s * 0.14 }]}>
            <View style={[styles.eyePupil, { backgroundColor: colors.eye, width: s * 0.15, height: s * 0.15, borderRadius: s * 0.075 }]}>
              <View style={[styles.eyeShine, { width: s * 0.05, height: s * 0.05 }]} />
              <View style={[styles.eyeShine2, { width: s * 0.03, height: s * 0.03 }]} />
            </View>
          </View>
          {/* 腮红 */}
          <View style={[styles.blush, { width: s * 0.2, height: s * 0.12, borderRadius: s * 0.1 }]} />
        </View>

        {/* 右眼 */}
        <View style={[styles.eyeWrap, { right: s * 0.08, top: s * 0.12 }]}>
          <View style={[styles.eyeWhite, { width: s * 0.28, height: s * 0.28, borderRadius: s * 0.14 }]}>
            <View style={[styles.eyePupil, { backgroundColor: colors.eye, width: s * 0.15, height: s * 0.15, borderRadius: s * 0.075 }]}>
              <View style={[styles.eyeShine, { width: s * 0.05, height: s * 0.05 }]} />
              <View style={[styles.eyeShine2, { width: s * 0.03, height: s * 0.03 }]} />
            </View>
          </View>
          {/* 腮红 */}
          <View style={[styles.blush, { width: s * 0.2, height: s * 0.12, borderRadius: s * 0.1 }]} />
        </View>

        {/* 微笑 */}
        <View style={[styles.smile, { borderTopWidth: s * 0.025, width: s * 0.15 }]} />

        {/* 额剑小触须 */}
        <View style={[styles.rostrum, { backgroundColor: colors.dark, left: s * 0.38, width: s * 0.04, height: s * 0.08 }]} />
        <View style={[styles.rostrum, { backgroundColor: colors.dark, left: s * 0.46, width: s * 0.035, height: s * 0.07 }]} />
        <View style={[styles.rostrum, { backgroundColor: colors.dark, right: s * 0.38, width: s * 0.04, height: s * 0.08 }]} />
        <View style={[styles.rostrum, { backgroundColor: colors.dark, right: s * 0.46, width: s * 0.035, height: s * 0.07 }]} />

        {/* 长触须 */}
        <Animated.View style={[
          styles.antenna, 
          { 
            backgroundColor: colors.dark, 
            left: s * 0.18, 
            width: s * 0.03, 
            height: s * 0.4,
            transform: [{ rotate: antennaRotate }]
          }
        ]} />
        <Animated.View style={[
          styles.antenna, 
          { 
            backgroundColor: colors.dark, 
            right: s * 0.18, 
            width: s * 0.03, 
            height: s * 0.4,
            transform: [{ rotate: `-${antennaRotate}` }]
          }
        ]} />
      </View>

      {/* 左钳子 */}
      <Animated.View style={[
        styles.clawWrap,
        {
          left: -s * 0.15,
          top: s * 0.25,
          transform: [{ rotate: leftClawRotate }],
        }
      ]}>
        {/* 钳臂 */}
        <View style={[styles.clawArm, { backgroundColor: colors.claw, width: s * 0.2, height: s * 0.12 }]}>
          <View style={[styles.clawJoint, { backgroundColor: colors.dark }]} />
        </View>
        <View style={[styles.clawArm, { backgroundColor: colors.claw, width: s * 0.18, height: s * 0.1, marginLeft: s * 0.05 }]}>
          <View style={[styles.clawJoint, { backgroundColor: colors.dark }]} />
        </View>
        {/* 钳子主体 */}
        <View style={[styles.clawBody, { backgroundColor: colors.claw, width: s * 0.45, height: s * 0.38, borderRadius: s * 0.12 }]}>
          <View style={[styles.clawTooth, { backgroundColor: colors.clawDark, top: s * 0.04 }]} />
          <View style={[styles.clawTooth, { backgroundColor: colors.clawDark, top: s * 0.12 }]} />
          <View style={[styles.clawTooth, { backgroundColor: colors.clawDark, top: s * 0.2 }]} />
          <View style={[styles.clawSpot, { backgroundColor: colors.spot, top: s * 0.08, left: s * 0.1 }]} />
          <View style={[styles.clawSpot, { backgroundColor: colors.spot, top: s * 0.18, left: s * 0.2 }]} />
          <View style={[styles.clawHighlight, { backgroundColor: colors.light }]} />
        </View>
        {/* 钳子下半部 */}
        <View style={[styles.clawLower, { backgroundColor: colors.clawDark, width: s * 0.4, height: s * 0.28 }]}>
          <View style={[styles.clawTooth, { backgroundColor: colors.dark, top: s * 0.06 }]} />
        </View>
      </Animated.View>

      {/* 右钳子（略小） */}
      <Animated.View style={[
        styles.clawWrap,
        {
          right: -s * 0.1,
          top: s * 0.35,
          transform: [{ rotate: rightClawRotate }],
        }
      ]}>
        <View style={[styles.clawArm, { backgroundColor: colors.claw, width: s * 0.18, height: s * 0.1 }]}>
          <View style={[styles.clawJoint, { backgroundColor: colors.dark }]} />
        </View>
        <View style={[styles.clawArm, { backgroundColor: colors.claw, width: s * 0.15, height: s * 0.08, marginLeft: s * 0.04 }]}>
          <View style={[styles.clawJoint, { backgroundColor: colors.dark }]} />
        </View>
        <View style={[styles.clawBody, { backgroundColor: colors.claw, width: s * 0.38, height: s * 0.32, borderRadius: s * 0.1 }]}>
          <View style={[styles.clawTooth, { backgroundColor: colors.clawDark, top: s * 0.03 }]} />
          <View style={[styles.clawTooth, { backgroundColor: colors.clawDark, top: s * 0.1 }]} />
          <View style={[styles.clawSpot, { backgroundColor: colors.spot, top: s * 0.06, left: s * 0.08 }]} />
          <View style={[styles.clawHighlight, { backgroundColor: colors.light, width: s * 0.1 }]} />
        </View>
        <View style={[styles.clawLower, { backgroundColor: colors.clawDark, width: s * 0.34, height: s * 0.24 }]}>
          <View style={[styles.clawTooth, { backgroundColor: colors.dark, top: s * 0.04 }]} />
        </View>
      </Animated.View>

      {/* 步足 */}
      <View style={styles.legsLeft}>
        {[0.12, 0.32, 0.52].map((pos, i) => (
          <View key={i} style={[styles.leg, { left: s * pos, backgroundColor: colors.main }]}>
            <View style={[styles.legJoint, { backgroundColor: colors.dark }]} />
            <View style={[styles.legTip, { backgroundColor: colors.dark }]} />
          </View>
        ))}
      </View>
      <View style={styles.legsRight}>
        {[0.12, 0.32, 0.52].map((pos, i) => (
          <View key={i} style={[styles.leg, { left: s * pos, backgroundColor: colors.main }]}>
            <View style={[styles.legJoint, { backgroundColor: colors.dark }]} />
            <View style={[styles.legTip, { backgroundColor: colors.dark }]} />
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
          Animated.timing(translateY, { toValue: -POND_HEIGHT - 100, duration, useNativeDriver: true }),
          Animated.timing(opacity, { toValue: 0.5, duration: 500, useNativeDriver: true }),
          Animated.timing(scale, { toValue: 1, duration: 800, useNativeDriver: true }),
          Animated.loop(Animated.sequence([
            Animated.timing(translateX, { toValue: 8, duration: 1200, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
            Animated.timing(translateX, { toValue: -8, duration: 1200, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
          ])),
        ]),
        Animated.timing(opacity, { toValue: 0, duration: 500, useNativeDriver: true }),
      ])
    ).start();
  }, []);

  return (
    <Animated.View style={[styles.bubble, { left: x, bottom: 20, width: size, height: size, borderRadius: size / 2, opacity, transform: [{ translateY }, { translateX }, { scale }] }]}>
      <View style={[styles.bubbleShine, { width: size * 0.3, height: size * 0.2 }]} />
    </Animated.View>
  );
};

// 水波纹
const WaterRipple = ({ delay, y }: { delay: number; y: number }) => {
  const scale = useRef(new Animated.Value(0.3)).current;
  const opacity = useRef(new Animated.Value(0.5)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.delay(delay),
        Animated.parallel([
          Animated.timing(scale, { toValue: 2.5, duration: 3000, useNativeDriver: true }),
          Animated.timing(opacity, { toValue: 0, duration: 3000, useNativeDriver: true }),
        ]),
        Animated.timing(scale, { toValue: 0.3, duration: 0, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 0.5, duration: 0, useNativeDriver: true }),
      ])
    ).start();
  }, []);

  return <Animated.View style={[styles.ripple, { top: y, opacity, transform: [{ scale }] }]} />;
};

// 水面光线
const LightRay = ({ x, delay }: { x: number; delay: number }) => {
  const opacity = useRef(new Animated.Value(0.1)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.delay(delay),
        Animated.timing(opacity, { toValue: 0.25, duration: 2500, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 0.1, duration: 2500, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ])
    ).start();
  }, []);

  return <Animated.View style={[styles.lightRay, { left: x, opacity }]} />;
};

// 水草
const Seaweed = ({ x, delay }: { x: number; delay: number }) => {
  const sway = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.delay(delay),
        Animated.timing(sway, { toValue: 1, duration: 3500, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(sway, { toValue: -1, duration: 3500, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ])
    ).start();
  }, []);

  const rotate = sway.interpolate({ inputRange: [-1, 0, 1], outputRange: ['-6deg', '0deg', '6deg'] });

  return (
    <Animated.View style={[styles.seaweed, { left: x, transform: [{ rotate }] }]}>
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
  const lobsterConfig = useMemo(() => {
    if (totalStaked <= 0) return { count: 0, types: { normal: 0, golden: 0, rainbow: 0 } };

    let count: number, normalCount = 0, goldenCount = 0, rainbowCount = 0;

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

  const lobsterPositions = useMemo(() => {
    const positions: Array<{ x: number; y: number; type: LobsterType; size: number }> = [];
    const { types } = lobsterConfig;
    const margin = 50;

    for (let i = 0; i < types.normal; i++) {
      positions.push({ x: margin + Math.random() * (width - margin * 2), y: 60 + Math.random() * (POND_HEIGHT - 130), type: 'normal', size: 55 + Math.random() * 8 });
    }
    for (let i = 0; i < types.golden; i++) {
      positions.push({ x: margin + Math.random() * (width - margin * 2), y: 50 + Math.random() * (POND_HEIGHT - 110), type: 'golden', size: 60 + Math.random() * 6 });
    }
    for (let i = 0; i < types.rainbow; i++) {
      positions.push({ x: margin + Math.random() * (width - margin * 2), y: 40 + Math.random() * (POND_HEIGHT - 100), type: 'rainbow', size: 65 + Math.random() * 6 });
    }

    return positions;
  }, [lobsterConfig]);

  const bubbles = useMemo(() => Array.from({ length: isActive ? 8 : 3 }, (_, i) => ({ id: i, x: 30 + Math.random() * (width - 60), delay: i * 600 + Math.random() * 400, size: 4 + Math.random() * 5 })), [isActive]);
  const ripples = useMemo(() => Array.from({ length: 4 }, (_, i) => ({ id: i, delay: i * 1200, y: 35 + Math.random() * 50 })), []);
  const lightRays = useMemo(() => Array.from({ length: 5 }, (_, i) => ({ id: i, x: 40 + i * (width / 5) + Math.random() * 30, delay: i * 350 })), []);
  const seaweeds = useMemo(() => Array.from({ length: 6 }, (_, i) => ({ id: i, x: 15 + i * (width / 5) + Math.random() * 25, delay: i * 280 })), []);

  return (
    <View style={styles.container}>
      {/* 水体背景 */}
      <View style={styles.waterBackground}>
        <View style={styles.deepWater} />
        <View style={styles.midWater} />
        <View style={styles.shallowWater} />
      </View>

      {/* 水面光线 */}
      {lightRays.map((ray) => <LightRay key={ray.id} x={ray.x} delay={ray.delay} />)}

      {/* 水波纹 */}
      {ripples.map((ripple) => <WaterRipple key={ripple.id} delay={ripple.delay} y={ripple.y} />)}

      {/* 水草 */}
      {seaweeds.map((seaweed) => <Seaweed key={seaweed.id} x={seaweed.x} delay={seaweed.delay} />)}

      {/* 池底 */}
      <View style={styles.pondFloor}>
        {Array.from({ length: 12 }).map((_, i) => (
          <View key={i} style={[styles.rock, { left: i * (width / 10) + Math.random() * 20, width: 10 + Math.random() * 14, height: 5 + Math.random() * 8, backgroundColor: i % 2 === 0 ? '#1A3D35' : '#153530' }]} />
        ))}
      </View>

      {/* 龙虾 */}
      {lobsterPositions.map((pos, index) => (
        <CuteLobster key={index} id={index} type={pos.type} size={pos.size} startX={pos.x} startY={pos.y} delay={index * 180 + Math.random() * 120} isActive={isActive} />
      ))}

      {/* 气泡 */}
      {bubbles.map((bubble) => <Bubble key={bubble.id} x={bubble.x} delay={bubble.delay} size={bubble.size} />)}

      {/* 空状态 */}
      {totalStaked <= 0 && (
        <View style={styles.emptyState}>
          <View style={styles.emptyLobster} />
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { width: '100%', height: POND_HEIGHT, overflow: 'hidden', backgroundColor: 'transparent' },
  waterBackground: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 },
  deepWater: { position: 'absolute', bottom: 0, left: 0, right: 0, height: '60%', backgroundColor: '#0A2530' },
  midWater: { position: 'absolute', top: '20%', left: 0, right: 0, height: '50%', backgroundColor: '#0D3545' },
  shallowWater: { position: 'absolute', top: 0, left: 0, right: 0, height: '35%', backgroundColor: '#104555' },
  lightRay: { position: 'absolute', top: 0, width: 2.5, height: 140, backgroundColor: 'rgba(255, 255, 255, 0.08)', transform: [{ rotate: '15deg' }] },
  ripple: { position: 'absolute', width: 70, height: 35, borderRadius: 35, borderWidth: 1.5, borderColor: 'rgba(255, 255, 255, 0.18)', backgroundColor: 'transparent' },
  seaweed: { position: 'absolute', bottom: 12, width: 6, height: 32, backgroundColor: '#1A4535', borderRadius: 3 },
  seaweedLeaf: { position: 'absolute', bottom: 0, left: 0, width: 6, height: 28, backgroundColor: '#1A4535', borderRadius: 3, opacity: 0.85 },
  pondFloor: { position: 'absolute', bottom: 0, left: 0, right: 0, height: 25, backgroundColor: '#0A1F1A' },
  rock: { position: 'absolute', bottom: 6, borderRadius: 5 },

  // 龙虾
  lobster: { position: 'absolute' },
  
  // 尾部
  tailWrap: { position: 'absolute' },
  tailSegment: { borderRadius: 8, position: 'relative' },
  tailSegment2: { borderRadius: 6, marginTop: -2, marginLeft: 3 },
  tailHighlight: { position: 'absolute', top: 3, left: 4, height: 4, borderRadius: 2, opacity: 0.6 },
  tailFan: { flexDirection: 'row', justifyContent: 'center', marginTop: -2 },
  fan: { width: 10, height: 18, borderRadius: 5, marginHorizontal: 1 },
  
  // 身体
  body: { position: 'absolute', left: 0, top: 0 },
  shellLine: { position: 'absolute', left: 8, height: 2, borderRadius: 1, opacity: 0.35 },
  spot: { position: 'absolute', borderRadius: 999 },
  bodyHighlight: { position: 'absolute', top: 6, left: 12, borderRadius: 6, opacity: 0.5 },
  
  // 头部
  head: { position: 'absolute', left: -5, top: -8 },
  faceSpot: { position: 'absolute', width: 5, height: 5, borderRadius: 3 },
  eyeWrap: { position: 'absolute' },
  eyeWhite: { backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center' },
  eyePupil: { position: 'relative' },
  eyeShine: { position: 'absolute', top: 1.5, left: 1.5, backgroundColor: 'rgba(255,255,255,0.95)', borderRadius: 999 },
  eyeShine2: { position: 'absolute', top: 4, left: 5, backgroundColor: 'rgba(255,255,255,0.7)', borderRadius: 999 },
  blush: { position: 'absolute', bottom: -10, left: -2, backgroundColor: 'rgba(255,100,80,0.3)' },
  smile: { position: 'absolute', bottom: 14, left: '50%', marginLeft: -8, height: 6, borderLeftWidth: 0, borderRightWidth: 0, borderBottomWidth: 0, borderStyle: 'solid', borderLeftColor: 'transparent', borderRightColor: 'transparent', borderTopColor: '#8B4513', borderRadius: 10 },
  rostrum: { position: 'absolute', top: -6, borderRadius: 2 },
  antenna: { position: 'absolute', top: -10, borderRadius: 2, transform: [{ rotate: '-30deg' }] },
  
  // 钳子
  clawWrap: { position: 'absolute' },
  clawArm: { borderRadius: 6, position: 'relative' },
  clawJoint: { position: 'absolute', right: 3, top: 3, width: 4, height: 4, borderRadius: 2, opacity: 0.5 },
  clawBody: { position: 'absolute', top: -5, left: 12, overflow: 'hidden' },
  clawTooth: { position: 'absolute', right: 4, width: 5, height: 6, borderRadius: 3 },
  clawSpot: { position: 'absolute', width: 5, height: 5, borderRadius: 3 },
  clawHighlight: { position: 'absolute', top: 5, left: 6, width: 14, height: 8, borderRadius: 4, opacity: 0.5 },
  clawLower: { position: 'absolute', top: 6, left: 14, borderRadius: 10 },
  
  // 步足
  legsLeft: { position: 'absolute', left: 8, bottom: 8, width: 40, height: 12 },
  legsRight: { position: 'absolute', right: 8, bottom: 8, width: 40, height: 12 },
  leg: { position: 'absolute', bottom: 0, width: 3, height: 14, borderRadius: 2 },
  legJoint: { position: 'absolute', bottom: 0, left: 0, width: 2.5, height: 7, borderRadius: 1, transform: [{ rotate: '35deg' }] },
  legTip: { position: 'absolute', bottom: -3, left: 0, width: 2, height: 5, borderRadius: 1 },
  
  // 气泡
  bubble: { position: 'absolute', backgroundColor: 'rgba(255, 255, 255, 0.12)', borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.2)' },
  bubbleShine: { position: 'absolute', top: 2, left: 2, backgroundColor: 'rgba(255, 255, 255, 0.45)', borderRadius: 2 },
  
  // 空状态
  emptyState: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, justifyContent: 'center', alignItems: 'center' },
  emptyLobster: { width: 50, height: 35, backgroundColor: 'rgba(255, 255, 255, 0.1)', borderRadius: 18 },
});
