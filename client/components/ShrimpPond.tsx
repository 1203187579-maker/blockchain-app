import React, { useEffect, useRef, useMemo } from 'react';
import { View, StyleSheet, Dimensions, Animated, Easing } from 'react-native';

const { width, height } = Dimensions.get('window');
const POND_HEIGHT = 300;

type ShrimpType = 'normal' | 'golden' | 'rainbow';

interface ShrimpProps {
  type: ShrimpType;
  size: number;
  startX: number;
  startY: number;
  delay: number;
  isActive: boolean;
}

// 真虾形状 - 细长身体、弯背、长触须、无大钳子
const Shrimp: React.FC<ShrimpProps> = ({ type, size, startX, startY, delay, isActive }) => {
  const translateX = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(0)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  const direction = useRef(Math.random() > 0.5 ? 1 : -1).current;
  const speed = useRef(3500 + Math.random() * 4000).current;
  const swimDist = useRef(30 + Math.random() * 40).current;
  const verticalDist = useRef(8 + Math.random() * 12).current;
  const tailWave = useRef(new Animated.Value(0)).current;
  const bodyCurve = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!isActive) return;

    Animated.sequence([Animated.delay(delay), Animated.timing(opacity, { toValue: 1, duration: 400, useNativeDriver: true })]).start();

    Animated.loop(Animated.sequence([
      Animated.timing(translateX, { toValue: swimDist * direction, duration: speed, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      Animated.timing(translateX, { toValue: -swimDist * direction, duration: speed, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
    ])).start();

    Animated.loop(Animated.sequence([
      Animated.timing(translateY, { toValue: -verticalDist, duration: 2800, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      Animated.timing(translateY, { toValue: verticalDist, duration: 2800, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
    ])).start();

    Animated.loop(Animated.sequence([
      Animated.timing(tailWave, { toValue: 1, duration: 200, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      Animated.timing(tailWave, { toValue: 0, duration: 200, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
    ])).start();

    Animated.loop(Animated.sequence([
      Animated.timing(bodyCurve, { toValue: 1, duration: 600, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      Animated.timing(bodyCurve, { toValue: 0, duration: 600, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
    ])).start();
  }, [isActive]);

  const tailAngle = direction === 1 
    ? tailWave.interpolate({ inputRange: [0, 1], outputRange: [0, 15] as any })
    : tailWave.interpolate({ inputRange: [0, 1], outputRange: [0, -15] as any });
  const flipX = direction === -1 ? -1 : 1;

  const getColors = () => {
    switch (type) {
      case 'golden':
        return { 
          body: 'rgba(245, 195, 80, 0.85)', 
          bodyEdge: '#D4A030', 
          bodyInner: 'rgba(255, 220, 120, 0.6)',
          stripe: '#C89020',
          translucent: 'rgba(255, 230, 150, 0.3)',
        };
      case 'rainbow':
        return { 
          body: 'rgba(200, 140, 160, 0.85)', 
          bodyEdge: '#B06080', 
          bodyInner: 'rgba(220, 180, 190, 0.6)',
          stripe: '#A05070',
          translucent: 'rgba(230, 200, 210, 0.3)',
        };
      default:
        return { 
          body: 'rgba(180, 200, 220, 0.8)', 
          bodyEdge: '#90A8B8', 
          bodyInner: 'rgba(210, 225, 235, 0.55)',
          stripe: '#7898A8',
          translucent: 'rgba(220, 235, 245, 0.25)',
        };
    }
  };

  const c = getColors();
  const s = size;
  const bodyLength = s * 2.2;
  const bodyHeight = s * 0.28;

  if (!isActive) return null;

  return (
    <Animated.View style={[styles.shrimp, { left: startX, top: startY, opacity, transform: [{ translateX }, { translateY }, { scaleX: flipX }] }]}>
      {/* 长触须 */}
      <View style={[styles.longAntenna, { left: s * 0.05, top: -s * 0.22, width: s * 0.6, height: 1.5, backgroundColor: c.bodyEdge, transform: [{ rotate: '-20deg' }] }]} />
      <View style={[styles.longAntenna, { left: s * 0.05, top: -s * 0.15, width: s * 0.55, height: 1.5, backgroundColor: c.bodyEdge, transform: [{ rotate: '-10deg' }] }]} />
      {/* 短触须 */}
      <View style={[styles.shortAntenna, { left: s * 0.1, top: s * 0.08, width: s * 0.15, height: 1.2, backgroundColor: c.bodyEdge }]} />
      <View style={[styles.shortAntenna, { right: s * 0.1, top: s * 0.08, width: s * 0.15, height: 1.2, backgroundColor: c.bodyEdge }]} />

      {/* 头部 */}
      <View style={[styles.head, { left: 0, top: s * 0.08, width: s * 0.35, height: s * 0.35, backgroundColor: c.body, borderRadius: s * 0.12, borderColor: c.bodyEdge, borderWidth: 1 }]}>
        <View style={[styles.eye, { left: s * 0.04, top: s * 0.06, width: s * 0.055, height: s * 0.055, backgroundColor: '#1A1A1A', borderRadius: s * 0.028 }]} />
        <View style={[styles.eye, { right: s * 0.04, top: s * 0.06, width: s * 0.055, height: s * 0.055, backgroundColor: '#1A1A1A', borderRadius: s * 0.028 }]} />
      </View>

      {/* 身体 */}
      <View style={[styles.body, { left: s * 0.28, top: s * 0.12, width: bodyLength * 0.55, height: bodyHeight }]}>
        {[0, 1, 2, 3, 4].map((i) => (
          <View key={i} style={[styles.bodySeg, { left: i * s * 0.22, width: s * 0.24, height: bodyHeight - i * 0.015, backgroundColor: i % 2 === 0 ? c.body : c.bodyInner, borderRadius: s * 0.08, borderColor: c.bodyEdge, borderWidth: 0.8 }]} />
        ))}
      </View>

      {/* 腹部 */}
      <Animated.View style={[styles.abdomen, { left: s * 1.35, top: s * 0.14, transform: [{ rotate: `${tailAngle}deg` }] }]}>
        {[0, 1, 2, 3].map((i) => (
          <View key={i} style={[styles.abdomenSeg, { left: i * s * 0.16, width: s * 0.18, height: bodyHeight - 2 - i * 0.5, backgroundColor: i % 2 === 0 ? c.body : c.bodyInner, borderRadius: s * 0.06, borderColor: c.bodyEdge, borderWidth: 0.6 }]} />
        ))}
      </Animated.View>

      {/* 尾扇 */}
      <Animated.View style={[styles.tailFan, { left: s * 1.95, top: s * 0.1, transform: [{ rotate: `${tailAngle * 1.2}deg` }] }]}>
        <View style={[styles.fanBlade, { left: -s * 0.08, width: s * 0.18, height: s * 0.22, backgroundColor: c.translucent, borderColor: c.bodyEdge, borderWidth: 0.8, borderRadius: s * 0.04, transform: [{ rotate: '25deg' }] }]} />
        <View style={[styles.fanBlade, { left: s * 0.08, top: s * 0.04, width: s * 0.12, height: s * 0.2, backgroundColor: c.body, borderColor: c.bodyEdge, borderWidth: 0.8, borderRadius: s * 0.04 }]} />
        <View style={[styles.fanBlade, { right: -s * 0.08, width: s * 0.18, height: s * 0.22, backgroundColor: c.translucent, borderColor: c.bodyEdge, borderWidth: 0.8, borderRadius: s * 0.04, transform: [{ rotate: '-25deg' }] }]} />
      </Animated.View>

      {/* 小腿 */}
      <View style={[styles.legs, { left: s * 0.4, top: s * 0.42 }]}>
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <View key={i} style={[styles.leg, { left: i * s * 0.2, width: 1, height: s * 0.12, backgroundColor: c.bodyEdge }]} />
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
        Animated.timing(opacity, { toValue: 0.35, duration: 500, useNativeDriver: true }),
        Animated.loop(Animated.sequence([
          Animated.timing(translateX, { toValue: 5, duration: 2500, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
          Animated.timing(translateX, { toValue: -5, duration: 2500, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        ])),
      ]),
      Animated.timing(opacity, { toValue: 0, duration: 300, useNativeDriver: true }),
    ])).start();
  }, []);

  return (
    <Animated.View style={{ position: 'absolute', left: x, bottom: 15, width: size, height: size, borderRadius: size / 2, backgroundColor: 'rgba(200, 230, 245, 0.12)', borderWidth: 0.5, borderColor: 'rgba(200, 230, 245, 0.2)', opacity, transform: [{ translateY }, { translateX }] }} />
  );
};

// 水草
const Seaweed = ({ x, delay }: { x: number; delay: number }) => {
  const sway = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.loop(Animated.sequence([
      Animated.delay(delay),
      Animated.timing(sway, { toValue: 1, duration: 7000, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      Animated.timing(sway, { toValue: -1, duration: 7000, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
    ])).start();
  }, []);
  const rotate = sway.interpolate({ inputRange: [-1, 0, 1], outputRange: ['-8deg', '0deg', '8deg'] });
  return <Animated.View style={{ position: 'absolute', bottom: 14, left: x, width: 4, height: 45, backgroundColor: '#1A5040', borderRadius: 2, transform: [{ rotate }] }} />;
};

interface ShrimpPondProps {
  totalStaked: number;
  dailyReward: number;
  isActive?: boolean;
  dailyRateDisplay?: string;
}

export default function ShrimpPond({ totalStaked, dailyReward, isActive = true, dailyRateDisplay }: ShrimpPondProps) {
  const shrimpConfig = useMemo(() => {
    if (totalStaked <= 0) return { count: 0, types: { normal: 0, golden: 0, rainbow: 0 } };
    let count: number, normalCount = 0, goldenCount = 0, rainbowCount = 0;
    if (totalStaked < 100) { count = Math.min(3, Math.max(1, Math.floor(totalStaked / 30))); normalCount = count; }
    else if (totalStaked < 1000) { count = Math.min(5, Math.max(2, Math.floor(totalStaked / 200))); normalCount = Math.floor(count * 0.6); goldenCount = count - normalCount; }
    else if (totalStaked < 5000) { count = Math.min(6, Math.max(3, Math.floor(totalStaked / 700))); normalCount = Math.floor(count * 0.4); goldenCount = Math.floor(count * 0.4); rainbowCount = count - normalCount - goldenCount; }
    else { count = Math.min(8, Math.max(4, Math.floor(totalStaked / 800))); normalCount = Math.floor(count * 0.3); goldenCount = Math.floor(count * 0.4); rainbowCount = count - normalCount - goldenCount; }
    return { count, types: { normal: normalCount, golden: goldenCount, rainbow: rainbowCount } };
  }, [totalStaked]);

  const shrimpPositions = useMemo(() => {
    const positions: Array<{ x: number; y: number; type: ShrimpType; size: number }> = [];
    const { types } = shrimpConfig;
    const margin = 50;
    for (let i = 0; i < types.normal; i++) positions.push({ x: margin + Math.random() * (width - margin * 2), y: 40 + Math.random() * (POND_HEIGHT - 100), type: 'normal', size: 42 + Math.random() * 12 });
    for (let i = 0; i < types.golden; i++) positions.push({ x: margin + Math.random() * (width - margin * 2), y: 35 + Math.random() * (POND_HEIGHT - 90), type: 'golden', size: 48 + Math.random() * 10 });
    for (let i = 0; i < types.rainbow; i++) positions.push({ x: margin + Math.random() * (width - margin * 2), y: 30 + Math.random() * (POND_HEIGHT - 80), type: 'rainbow', size: 52 + Math.random() * 12 });
    return positions;
  }, [shrimpConfig]);

  const bubbles = useMemo(() => Array.from({ length: isActive ? 8 : 2 }, (_, i) => ({ id: i, x: 20 + Math.random() * (width - 40), delay: i * 500 + Math.random() * 400, size: 2 + Math.random() * 4 })), [isActive]);
  const seaweeds = useMemo(() => Array.from({ length: 5 }, (_, i) => ({ id: i, x: 10 + i * (width / 5) + Math.random() * 12, delay: i * 300 })), []);

  return (
    <View style={styles.container}>
      <View style={styles.waterBg}>
        <View style={[styles.waterLayer, { bottom: 0, height: '80%', backgroundColor: '#041218' }]} />
        <View style={[styles.waterLayer, { top: '20%', height: '60%', backgroundColor: '#061A25' }]} />
        <View style={[styles.waterLayer, { top: 0, height: '50%', backgroundColor: '#082535' }]} />
        <View style={[styles.waterLayer, { top: 0, height: '30%', backgroundColor: '#0A3045' }]} />
      </View>
      {seaweeds.map((sw) => <Seaweed key={sw.id} x={sw.x} delay={sw.delay} />)}
      <View style={styles.floor} />
      {shrimpPositions.map((pos, idx) => (
        <Shrimp key={idx} type={pos.type} size={pos.size} startX={pos.x} startY={pos.y} delay={idx * 200 + Math.random() * 150} isActive={isActive} />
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
  floor: { position: 'absolute', bottom: 0, left: 0, right: 0, height: 16, backgroundColor: '#030D08' },
  empty: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 },
  shrimp: { position: 'absolute', width: 180, height: 55 },
  head: { position: 'absolute', justifyContent: 'center', alignItems: 'center' },
  eye: { position: 'absolute' },
  longAntenna: { position: 'absolute', borderRadius: 1 },
  shortAntenna: { position: 'absolute', borderRadius: 1 },
  body: { position: 'absolute', flexDirection: 'row' },
  bodySeg: { position: 'absolute' },
  abdomen: { position: 'absolute', flexDirection: 'row' },
  abdomenSeg: { position: 'absolute' },
  tailFan: { position: 'absolute', flexDirection: 'row', justifyContent: 'center', alignItems: 'center' },
  fanBlade: { position: 'absolute' },
  legs: { position: 'absolute', flexDirection: 'row' },
  leg: { position: 'absolute', bottom: 0 },
});
