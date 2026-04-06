import React, { useEffect, useRef, useMemo } from 'react';
import { View, StyleSheet, Dimensions, Animated, Easing } from 'react-native';

const { width } = Dimensions.get('window');
const POND_HEIGHT = 300;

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

// 扁平化风格龙虾
const Lobster: React.FC<LobsterProps> = ({ type, size, startX, startY, delay, isActive }) => {
  const translateX = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(0)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  const scaleX = useRef(new Animated.Value(1)).current;
  const tailSwing = useRef(new Animated.Value(0)).current;
  const clawOpen = useRef(new Animated.Value(0)).current;
  
  const direction = useRef(Math.random() > 0.5 ? 1 : -1).current;
  const speed = useRef(5000 + Math.random() * 3000).current;
  const swimDist = useRef(30 + Math.random() * 35).current;
  const verticalDist = useRef(10 + Math.random() * 10).current;

  useEffect(() => {
    if (!isActive) return;

    Animated.sequence([
      Animated.delay(delay),
      Animated.timing(opacity, { toValue: 1, duration: 600, useNativeDriver: true }),
    ]).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(translateX, { toValue: swimDist * direction, duration: speed, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(translateX, { toValue: -swimDist * direction, duration: speed, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ])
    ).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(translateY, { toValue: -verticalDist, duration: 3000, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(translateY, { toValue: verticalDist, duration: 3000, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ])
    ).start();

    // 尾部摆动
    Animated.loop(
      Animated.sequence([
        Animated.timing(tailSwing, { toValue: 1, duration: 600, useNativeDriver: true }),
        Animated.timing(tailSwing, { toValue: -1, duration: 600, useNativeDriver: true }),
      ])
    ).start();

    // 钳子开合
    Animated.loop(
      Animated.sequence([
        Animated.timing(clawOpen, { toValue: 1, duration: 700, useNativeDriver: true }),
        Animated.timing(clawOpen, { toValue: -1, duration: 700, useNativeDriver: true }),
      ])
    ).start();

    scaleX.setValue(direction === 1 ? 1 : -1);
  }, [isActive]);

  const tailRotate = tailSwing.interpolate({ inputRange: [-1, 0, 1], outputRange: ['-10deg', '0deg', '10deg'] });
  const clawAngle = clawOpen.interpolate({ inputRange: [-1, 0, 1], outputRange: ['-6deg', '0deg', '6deg'] });

  // 颜色
  const getColors = () => {
    switch (type) {
      case 'golden':
        return { body: '#D4883C', dark: '#B06820', light: '#F0A850', claw: '#E09840' };
      case 'rainbow':
        return { body: '#C04050', dark: '#902030', light: '#E06070', claw: '#D05060' };
      default:
        return { body: '#C85040', dark: '#902820', light: '#E87060', claw: '#D86048' };
    }
  };

  const c = getColors();
  const s = size;

  if (!isActive) return null;

  return (
    <Animated.View style={[
      styles.lobster,
      {
        left: startX,
        top: startY,
        width: s * 2.2,
        height: s * 0.7,
        opacity,
        transform: [{ translateX }, { translateY }, { scaleX }],
      }
    ]}>
      {/* 尾扇 */}
      <Animated.View style={[
        styles.tail,
        {
          left: s * 1.7,
          top: s * 0.18,
          transform: [{ rotate: tailRotate }]
        }
      ]}>
        <View style={[styles.tailFan, { backgroundColor: c.dark, width: s * 0.15, height: s * 0.22 }]} />
        <View style={[styles.tailFan, { backgroundColor: c.body, left: s * 0.08, width: s * 0.12, height: s * 0.18 }]} />
        <View style={[styles.tailFan, { backgroundColor: c.dark, top: s * 0.08, width: s * 0.15, height: s * 0.22 }]} />
      </Animated.View>

      {/* 腹部 */}
      <View style={[styles.abdomen, { left: s * 0.6, top: s * 0.22 }]}>
        <View style={[styles.abSeg, { left: 0, width: s * 0.28, height: s * 0.26, backgroundColor: c.body }]} />
        <View style={[styles.abSeg, { left: s * 0.24, width: s * 0.26, height: s * 0.24, backgroundColor: c.light }]} />
        <View style={[styles.abSeg, { left: s * 0.46, width: s * 0.24, height: s * 0.22, backgroundColor: c.body }]} />
        <View style={[styles.abSeg, { left: s * 0.66, width: s * 0.22, height: s * 0.2, backgroundColor: c.light }]} />
      </View>

      {/* 头胸部 */}
      <View style={[styles.thorax, { left: 0, top: s * 0.08, width: s * 0.65, height: s * 0.42, backgroundColor: c.dark }]}>
        <View style={[styles.thoraxLight, { backgroundColor: c.light }]} />
      </View>

      {/* 头部 */}
      <View style={[styles.head, { left: -s * 0.05, top: s * 0.15, width: s * 0.25, height: s * 0.28, backgroundColor: c.dark }]}>
        {/* 眼睛 */}
        <View style={[styles.eye, { left: s * 0.02, top: -s * 0.03, backgroundColor: '#0A0A0A' }]} />
        <View style={[styles.eye, { right: s * 0.02, top: -s * 0.03, backgroundColor: '#0A0A0A' }]} />
        {/* 触须 */}
        <View style={[styles.antenna, { left: s * 0.04, backgroundColor: c.dark }]} />
        <View style={[styles.antenna, { right: s * 0.04, backgroundColor: c.dark }]} />
      </View>

      {/* 大钳子 */}
      <Animated.View style={[
        styles.claw,
        {
          left: -s * 0.15,
          top: s * 0.5,
          transform: [{ rotate: clawAngle }]
        }
      ]}>
        <View style={[styles.clawArm, { width: s * 0.2, height: s * 0.1, backgroundColor: c.claw }]} />
        <View style={[styles.clawPalm, { left: s * 0.16, width: s * 0.18, height: s * 0.22, backgroundColor: c.claw }]} />
        <View style={[styles.clawFinger, { left: s * 0.3, top: -s * 0.02, width: s * 0.14, height: s * 0.08, backgroundColor: c.dark }]} />
        <View style={[styles.clawFinger, { left: s * 0.3, bottom: -s * 0.02, width: s * 0.12, height: s * 0.06, backgroundColor: c.dark }]} />
      </Animated.View>

      {/* 小钳子 */}
      <Animated.View style={[
        styles.claw,
        {
          left: -s * 0.12,
          top: s * 0.05,
          transform: [{ rotate: clawAngle }]
        }
      ]}>
        <View style={[styles.clawArm, { width: s * 0.15, height: s * 0.08, backgroundColor: c.claw }]} />
        <View style={[styles.clawPalm, { left: s * 0.12, width: s * 0.12, height: s * 0.15, backgroundColor: c.claw }]} />
        <View style={[styles.clawFinger, { left: s * 0.22, top: -s * 0.015, width: s * 0.1, height: s * 0.05, backgroundColor: c.dark }]} />
      </Animated.View>

      {/* 步足 */}
      <View style={[styles.legs, { left: s * 0.08, top: s * 0.48 }]}>
        <View style={[styles.leg, { left: 0, backgroundColor: c.body }]} />
        <View style={[styles.leg, { left: s * 0.12, backgroundColor: c.body }]} />
        <View style={[styles.leg, { left: s * 0.24, backgroundColor: c.body }]} />
        <View style={[styles.leg, { left: s * 0.36, backgroundColor: c.body }]} />
      </View>
    </Animated.View>
  );
};

// 气泡
const Bubble = ({ x, delay, size }: { x: number; delay: number; size: number }) => {
  const translateY = useRef(new Animated.Value(0)).current;
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const duration = 8000 + Math.random() * 5000;
    Animated.loop(
      Animated.sequence([
        Animated.delay(delay),
        Animated.parallel([
          Animated.timing(translateY, { toValue: -POND_HEIGHT - 60, duration, useNativeDriver: true }),
          Animated.timing(opacity, { toValue: 0.3, duration: 600, useNativeDriver: true }),
        ]),
        Animated.timing(opacity, { toValue: 0, duration: 400, useNativeDriver: true }),
      ])
    ).start();
  }, []);

  return (
    <Animated.View style={{
      position: 'absolute', left: x, bottom: 15,
      width: size, height: size, borderRadius: size / 2,
      backgroundColor: 'rgba(160, 200, 220, 0.1)',
      borderWidth: 0.5, borderColor: 'rgba(160, 200, 220, 0.12)',
      opacity, transform: [{ translateY }],
    }} />
  );
};

// 水草
const Seaweed = ({ x, delay }: { x: number; delay: number }) => {
  const sway = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.delay(delay),
        Animated.timing(sway, { toValue: 1, duration: 5000, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(sway, { toValue: -1, duration: 5000, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ])
    ).start();
  }, []);
  const rotate = sway.interpolate({ inputRange: [-1, 0, 1], outputRange: ['-3deg', '0deg', '3deg'] });
  return (
    <Animated.View style={{ position: 'absolute', bottom: 10, left: x, width: 3, height: 30, backgroundColor: '#14382F', borderRadius: 1.5, transform: [{ rotate }] }} />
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
    if (totalStaked < 100) { count = Math.min(2, Math.max(1, Math.floor(totalStaked / 50))); normalCount = count; }
    else if (totalStaked < 1000) { count = Math.min(3, Math.max(2, Math.floor(totalStaked / 300))); normalCount = Math.floor(count * 0.6); goldenCount = count - normalCount; }
    else if (totalStaked < 5000) { count = Math.min(4, Math.max(3, Math.floor(totalStaked / 1000))); normalCount = Math.floor(count * 0.4); goldenCount = Math.floor(count * 0.4); rainbowCount = count - normalCount - goldenCount; }
    else { count = Math.min(5, Math.max(4, Math.floor(totalStaked / 1200))); normalCount = Math.floor(count * 0.3); goldenCount = Math.floor(count * 0.4); rainbowCount = count - normalCount - goldenCount; }
    return { count, types: { normal: normalCount, golden: goldenCount, rainbow: rainbowCount } };
  }, [totalStaked]);

  const lobsterPositions = useMemo(() => {
    const positions: Array<{ x: number; y: number; type: LobsterType; size: number }> = [];
    const { types } = lobsterConfig;
    const margin = 50;
    for (let i = 0; i < types.normal; i++) positions.push({ x: margin + Math.random() * (width - margin * 2), y: 55 + Math.random() * (POND_HEIGHT - 120), type: 'normal', size: 50 + Math.random() * 10 });
    for (let i = 0; i < types.golden; i++) positions.push({ x: margin + Math.random() * (width - margin * 2), y: 50 + Math.random() * (POND_HEIGHT - 100), type: 'golden', size: 55 + Math.random() * 8 });
    for (let i = 0; i < types.rainbow; i++) positions.push({ x: margin + Math.random() * (width - margin * 2), y: 45 + Math.random() * (POND_HEIGHT - 90), type: 'rainbow', size: 58 + Math.random() * 10 });
    return positions;
  }, [lobsterConfig]);

  const bubbles = useMemo(() => Array.from({ length: isActive ? 5 : 2 }, (_, i) => ({ id: i, x: 25 + Math.random() * (width - 50), delay: i * 800 + Math.random() * 400, size: 2 + Math.random() * 3 })), [isActive]);
  const seaweeds = useMemo(() => Array.from({ length: 4 }, (_, i) => ({ id: i, x: 15 + i * (width / 3.5) + Math.random() * 10, delay: i * 500 })), []);

  return (
    <View style={styles.container}>
      {/* 水体背景 */}
      <View style={styles.waterBg}>
        <View style={[styles.waterLayer, { bottom: 0, height: '75%', backgroundColor: '#061518' }]} />
        <View style={[styles.waterLayer, { top: '12%', height: '60%', backgroundColor: '#092530' }]} />
        <View style={[styles.waterLayer, { top: 0, height: '45%', backgroundColor: '#0C3540' }]} />
        <View style={[styles.waterLayer, { top: 0, height: '25%', backgroundColor: '#0F4550' }]} />
      </View>

      {/* 水草 */}
      {seaweeds.map((sw) => <Seaweed key={sw.id} x={sw.x} delay={sw.delay} />)}

      {/* 海底 */}
      <View style={styles.floor} />

      {/* 龙虾 */}
      {lobsterPositions.map((pos, idx) => <Lobster key={idx} id={idx} type={pos.type} size={pos.size} startX={pos.x} startY={pos.y} delay={idx * 250 + Math.random() * 150} isActive={isActive} />)}

      {/* 气泡 */}
      {bubbles.map((b) => <Bubble key={b.id} x={b.x} delay={b.delay} size={b.size} />)}

      {/* 空状态 */}
      {totalStaked <= 0 && <View style={styles.empty} />}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { width: '100%', height: POND_HEIGHT, overflow: 'hidden', backgroundColor: 'transparent' },
  waterBg: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 },
  waterLayer: { position: 'absolute', left: 0, right: 0 },
  floor: { position: 'absolute', bottom: 0, left: 0, right: 0, height: 14, backgroundColor: '#051008' },
  empty: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 },

  // 龙虾
  lobster: { position: 'absolute' },
  
  // 尾部
  tail: { position: 'absolute' },
  tailFan: { position: 'absolute', borderRadius: 3 },
  
  // 腹部
  abdomen: { position: 'absolute' },
  abSeg: { position: 'absolute', borderRadius: 4 },
  
  // 头胸部
  thorax: { position: 'absolute', borderRadius: 10 },
  thoraxLight: { position: 'absolute', top: 4, left: 5, width: 12, height: 5, borderRadius: 2.5, opacity: 0.25 },
  
  // 头部
  head: { position: 'absolute', borderRadius: 8 },
  eye: { position: 'absolute', width: 5, height: 5, borderRadius: 2.5 },
  antenna: { position: 'absolute', top: -8, width: 1.5, height: 25, borderRadius: 0.75 },
  
  // 钳子
  claw: { position: 'absolute' },
  clawArm: { borderRadius: 3 },
  clawPalm: { position: 'absolute', borderRadius: 5 },
  clawFinger: { position: 'absolute', borderRadius: 2 },
  
  // 步足
  legs: { position: 'absolute' },
  leg: { position: 'absolute', width: 2, height: 18, borderRadius: 1 },
});
