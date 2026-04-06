import React, { useEffect, useRef, useMemo } from 'react';
import { View, StyleSheet, Dimensions, Animated, Easing } from 'react-native';

const { width } = Dimensions.get('window');
const POND_HEIGHT = 300;

type LobsterType = 'normal' | 'golden' | 'rainbow';

interface LobsterProps {
  type: LobsterType;
  size: number;
  startX: number;
  startY: number;
  delay: number;
  isActive: boolean;
}

// 横向扁平化风格的龙虾
const Lobster: React.FC<LobsterProps> = ({ type, size, startX, startY, delay, isActive }) => {
  const translateX = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(0)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  const direction = useRef(Math.random() > 0.5 ? 1 : -1).current;
  const speed = useRef(4000 + Math.random() * 4000).current;
  const swimDist = useRef(20 + Math.random() * 35).current;
  const verticalDist = useRef(6 + Math.random() * 10).current;
  const clawAngle = useRef(new Animated.Value(0)).current;
  const tailWave = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!isActive) return;

    Animated.sequence([Animated.delay(delay), Animated.timing(opacity, { toValue: 1, duration: 400, useNativeDriver: true })]).start();

    // 水平游动
    Animated.loop(Animated.sequence([
      Animated.timing(translateX, { toValue: swimDist * direction, duration: speed, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      Animated.timing(translateX, { toValue: -swimDist * direction, duration: speed, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
    ])).start();

    // 上下浮动
    Animated.loop(Animated.sequence([
      Animated.timing(translateY, { toValue: -verticalDist, duration: 3200, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      Animated.timing(translateY, { toValue: verticalDist, duration: 3200, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
    ])).start();

    // 钳子开合
    Animated.loop(Animated.sequence([
      Animated.timing(clawAngle, { toValue: 1, duration: 600, useNativeDriver: true }),
      Animated.timing(clawAngle, { toValue: 0, duration: 600, useNativeDriver: true }),
    ])).start();

    // 尾巴摆动
    Animated.loop(Animated.sequence([
      Animated.timing(tailWave, { toValue: 1, duration: 1000, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      Animated.timing(tailWave, { toValue: 0, duration: 1000, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
    ])).start();
  }, [isActive]);

  const clawOpen = clawAngle.interpolate({ inputRange: [0, 1], outputRange: [0.7, 1] });
  const tailAngle = tailWave.interpolate({ inputRange: [0, 1], outputRange: [0, direction * 6] });

  const getColors = () => {
    switch (type) {
      case 'golden':
        return { main: '#E89840', shadow: '#C07828', light: '#F8C060', dark: '#A05818', claw: '#D88838', clawDark: '#B06820' };
      case 'rainbow':
        return { main: '#D06878', shadow: '#A84858', light: '#E88898', dark: '#883840', claw: '#C06070', clawDark: '#A04050' };
      default:
        return { main: '#D87060', shadow: '#A85040', light: '#F09080', dark: '#884030', claw: '#C06858', clawDark: '#985048' };
    }
  };

  const c = getColors();
  const s = size;
  const flipX = direction === -1 ? -1 : 1;

  if (!isActive) return null;

  return (
    <Animated.View style={[styles.lobster, { left: startX, top: startY, opacity, transform: [{ translateX }, { translateY }, { scaleX: flipX }] }]}>
      {/* 大钳子 */}
      <Animated.View style={[styles.bigClaw, { left: -s * 0.25, top: s * 0.45, transform: [{ scaleX: clawOpen }] }]}>
        <View style={[styles.bigClawArm, { width: s * 0.15, height: s * 0.12, backgroundColor: c.claw, borderRadius: s * 0.04 }]} />
        <View style={[styles.bigClawPalm, { left: s * 0.12, width: s * 0.2, height: s * 0.3, backgroundColor: c.claw, borderRadius: s * 0.07 }]}>
          <View style={[styles.bigClawUpper, { top: -s * 0.05, width: s * 0.18, height: s * 0.1, backgroundColor: c.clawDark, borderRadius: s * 0.03 }]} />
          <View style={[styles.bigClawLower, { bottom: -s * 0.05, width: s * 0.14, height: s * 0.08, backgroundColor: c.clawDark, borderRadius: s * 0.03 }]} />
        </View>
      </Animated.View>

      {/* 小钳子 */}
      <View style={[styles.smallClaw, { left: -s * 0.15, top: s * 0.15 }]}>
        <View style={[styles.smallClawArm, { width: s * 0.1, height: s * 0.08, backgroundColor: c.claw, borderRadius: s * 0.03 }]} />
        <View style={[styles.smallClawPalm, { left: s * 0.08, width: s * 0.12, height: s * 0.18, backgroundColor: c.claw, borderRadius: s * 0.05 }]}>
          <View style={[styles.smallClawUpper, { top: -s * 0.03, width: s * 0.1, height: s * 0.06, backgroundColor: c.clawDark, borderRadius: s * 0.02 }]} />
          <View style={[styles.smallClawLower, { bottom: -s * 0.03, width: s * 0.08, height: s * 0.05, backgroundColor: c.clawDark, borderRadius: s * 0.02 }]} />
        </View>
      </View>

      {/* 头胸 - 主要身体 */}
      <View style={[styles.thorax, { width: s * 0.65, height: s * 0.5, backgroundColor: c.main, borderRadius: s * 0.12 }]}>
        {/* 高光 */}
        <View style={[styles.highlight, { top: s * 0.08, width: s * 0.18, height: s * 0.1, backgroundColor: c.light, borderRadius: s * 0.04, opacity: 0.4 }]} />
      </View>

      {/* 头部 */}
      <View style={[styles.head, { left: -s * 0.12, top: s * 0.1, width: s * 0.28, height: s * 0.32, backgroundColor: c.shadow, borderRadius: s * 0.08 }]}>
        {/* 眼睛 */}
        <View style={[styles.eye, { left: s * 0.04, top: s * 0.04, width: s * 0.06, height: s * 0.06, backgroundColor: '#222', borderRadius: s * 0.03 }]} />
        <View style={[styles.eye, { right: s * 0.04, top: s * 0.04, width: s * 0.06, height: s * 0.06, backgroundColor: '#222', borderRadius: s * 0.03 }]} />
        {/* 触须 */}
        <View style={[styles.antenna, { left: s * 0.06, top: -s * 0.08, width: 2, height: s * 0.18, backgroundColor: c.main }]} />
        <View style={[styles.antenna, { right: s * 0.06, top: -s * 0.08, width: 2, height: s * 0.18, backgroundColor: c.main }]} />
      </View>

      {/* 腹部 */}
      <Animated.View style={[styles.abdomen, { left: s * 0.55, transform: [{ rotate: `${tailAngle}deg` }] }]}>
        {[0, 1, 2].map((i) => (
          <View key={i} style={[styles.abdomenSeg, { left: i * s * 0.18, width: s * 0.2, height: s * (0.32 - i * 0.05), backgroundColor: i % 2 === 0 ? c.main : c.shadow, borderRadius: s * 0.07 }]} />
        ))}
      </Animated.View>

      {/* 尾扇 */}
      <Animated.View style={[styles.tailFan, { left: s * 1.05, top: s * 0.12, transform: [{ rotate: `${tailAngle * 1.5}deg` }] }]}>
        <View style={[styles.fanMain, { width: s * 0.22, height: s * 0.32, backgroundColor: c.dark, borderRadius: s * 0.06 }]}>
          <View style={[styles.fanInner, { left: s * 0.04, top: s * 0.04, width: s * 0.14, height: s * 0.24, backgroundColor: c.shadow, borderRadius: s * 0.04 }]} />
        </View>
      </Animated.View>

      {/* 腿 */}
      <View style={[styles.legs, { top: s * 0.55, left: s * 0.08 }]}>
        {[0, 1, 2, 3].map((i) => (
          <View key={i} style={[styles.leg, { left: i * s * 0.12, width: s * 0.015, height: s * 0.18, backgroundColor: c.shadow }]} />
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

  useEffect(() => {
    const duration = 8000 + Math.random() * 5000;
    Animated.loop(Animated.sequence([
      Animated.delay(delay),
      Animated.parallel([
        Animated.timing(translateY, { toValue: -POND_HEIGHT - 50, duration, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 0.4, duration: 500, useNativeDriver: true }),
        Animated.loop(Animated.sequence([
          Animated.timing(translateX, { toValue: 4, duration: 2000, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
          Animated.timing(translateX, { toValue: -4, duration: 2000, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        ])),
      ]),
      Animated.timing(opacity, { toValue: 0, duration: 300, useNativeDriver: true }),
    ])).start();
  }, []);

  return (
    <Animated.View style={{
      position: 'absolute', left: x, bottom: 15,
      width: size, height: size, borderRadius: size / 2,
      backgroundColor: 'rgba(200, 235, 245, 0.1)',
      borderWidth: 0.5, borderColor: 'rgba(200, 235, 245, 0.15)',
      opacity, transform: [{ translateY }, { translateX }],
    }} />
  );
};

// 水草
const Seaweed = ({ x, delay }: { x: number; delay: number }) => {
  const sway = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.loop(Animated.sequence([
      Animated.delay(delay),
      Animated.timing(sway, { toValue: 1, duration: 6000, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      Animated.timing(sway, { toValue: -1, duration: 6000, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
    ])).start();
  }, []);
  const rotate = sway.interpolate({ inputRange: [-1, 0, 1], outputRange: ['-6deg', '0deg', '6deg'] });
  return (
    <Animated.View style={{ position: 'absolute', bottom: 12, left: x, width: 5, height: 40, backgroundColor: '#1A5040', borderRadius: 3, transform: [{ rotate }] }} />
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
    for (let i = 0; i < types.normal; i++) positions.push({ x: margin + Math.random() * (width - margin * 2), y: 50 + Math.random() * (POND_HEIGHT - 110), type: 'normal', size: 52 + Math.random() * 12 });
    for (let i = 0; i < types.golden; i++) positions.push({ x: margin + Math.random() * (width - margin * 2), y: 45 + Math.random() * (POND_HEIGHT - 100), type: 'golden', size: 58 + Math.random() * 10 });
    for (let i = 0; i < types.rainbow; i++) positions.push({ x: margin + Math.random() * (width - margin * 2), y: 40 + Math.random() * (POND_HEIGHT - 90), type: 'rainbow', size: 62 + Math.random() * 12 });
    return positions;
  }, [lobsterConfig]);

  const bubbles = useMemo(() => Array.from({ length: isActive ? 6 : 2 }, (_, i) => ({ id: i, x: 20 + Math.random() * (width - 40), delay: i * 600 + Math.random() * 400, size: 2.5 + Math.random() * 4 })), [isActive]);
  const seaweeds = useMemo(() => Array.from({ length: 4 }, (_, i) => ({ id: i, x: 15 + i * (width / 3.8) + Math.random() * 15, delay: i * 400 })), []);

  return (
    <View style={styles.container}>
      <View style={styles.waterBg}>
        <View style={[styles.waterLayer, { bottom: 0, height: '75%', backgroundColor: '#051518' }]} />
        <View style={[styles.waterLayer, { top: '18%', height: '55%', backgroundColor: '#082028' }]} />
        <View style={[styles.waterLayer, { top: 0, height: '45%', backgroundColor: '#0B3040' }]} />
        <View style={[styles.waterLayer, { top: 0, height: '25%', backgroundColor: '#0E4050' }]} />
      </View>

      {seaweeds.map((sw) => <Seaweed key={sw.id} x={sw.x} delay={sw.delay} />)}

      <View style={styles.floor} />

      {lobsterPositions.map((pos, idx) => (
        <Lobster key={idx} type={pos.type} size={pos.size} startX={pos.x} startY={pos.y} delay={idx * 250 + Math.random() * 200} isActive={isActive} />
      ))}

      {bubbles.map((b) => <Bubble key={b.id} x={b.x} delay={b.delay} size={b.size} />)}

      {totalStaked <= 0 && <View style={styles.empty} />}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { width: '100%', height: POND_HEIGHT, overflow: 'hidden', backgroundColor: 'transparent' },
  waterBg: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 },
  waterLayer: { position: 'absolute', left: 0, right: 0 },
  floor: { position: 'absolute', bottom: 0, left: 0, right: 0, height: 14, backgroundColor: '#041008' },
  empty: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 },
  lobster: { position: 'absolute', width: 150, height: 70 },

  bigClaw: { position: 'absolute' },
  bigClawArm: { borderRadius: 6 },
  bigClawPalm: { position: 'absolute', justifyContent: 'space-between', alignItems: 'center' },
  bigClawUpper: { position: 'absolute', left: 0, right: 0 },
  bigClawLower: { position: 'absolute', left: 0, right: 0 },

  smallClaw: { position: 'absolute' },
  smallClawArm: { borderRadius: 4 },
  smallClawPalm: { position: 'absolute', justifyContent: 'space-between', alignItems: 'center' },
  smallClawUpper: { position: 'absolute', left: 0, right: 0 },
  smallClawLower: { position: 'absolute', left: 0, right: 0 },

  thorax: { position: 'absolute', left: 10, top: 8 },
  highlight: { position: 'absolute', left: 8 },

  head: { position: 'absolute' },
  eye: { position: 'absolute' },
  antenna: { position: 'absolute', borderRadius: 1 },

  abdomen: { position: 'absolute', flexDirection: 'row', top: 10 },
  abdomenSeg: { position: 'absolute' },

  tailFan: { position: 'absolute' },
  fanMain: { justifyContent: 'center', alignItems: 'center' },
  fanInner: { position: 'absolute' },

  legs: { position: 'absolute', flexDirection: 'row' },
  leg: { position: 'absolute', borderRadius: 2 },
});
