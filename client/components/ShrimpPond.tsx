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

// 真实感龙虾组件
const RealLobster: React.FC<LobsterProps> = ({ type, size, startX, startY, delay, isActive }) => {
  const translateX = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(0)).current;
  const tailWave = useRef(new Animated.Value(0)).current;
  const clawMove = useRef(new Animated.Value(0)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  const scaleX = useRef(new Animated.Value(1)).current;
  
  const direction = useRef(Math.random() > 0.5 ? 1 : -1).current;
  const speed = useRef(5000 + Math.random() * 4000).current;
  const swimDist = useRef(40 + Math.random() * 50).current;
  const verticalDist = useRef(12 + Math.random() * 12).current;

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

    Animated.loop(
      Animated.sequence([
        Animated.timing(tailWave, { toValue: 1, duration: 800, useNativeDriver: true }),
        Animated.timing(tailWave, { toValue: -1, duration: 800, useNativeDriver: true }),
      ])
    ).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(clawMove, { toValue: 1, duration: 600, useNativeDriver: true }),
        Animated.timing(clawMove, { toValue: -1, duration: 600, useNativeDriver: true }),
      ])
    ).start();

    scaleX.setValue(direction === 1 ? 1 : -1);
  }, [isActive]);

  const tailRotate = tailWave.interpolate({ inputRange: [-1, 0, 1], outputRange: ['-12deg', '0deg', '12deg'] });
  const clawRotate = clawMove.interpolate({ inputRange: [-1, 0, 1], outputRange: ['-8deg', '0deg', '8deg'] });

  // 龙虾颜色
  const getColors = () => {
    switch (type) {
      case 'golden':
        return {
          body: '#C87830',
          bodyLight: '#E8A050',
          bodyDark: '#8B4513',
          claw: '#D48840',
          clawDark: '#9B5520',
          under: '#F0D0A0',
        };
      case 'rainbow':
        return {
          body: '#B04050',
          bodyLight: '#D06070',
          bodyDark: '#802030',
          claw: '#C05060',
          clawDark: '#802030',
          under: '#F0C0C8',
        };
      default:
        return {
          body: '#B85030',
          bodyLight: '#D87850',
          bodyDark: '#8B3018',
          claw: '#C06030',
          clawDark: '#803018',
          under: '#F0D8C0',
        };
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
        width: s * 3.2,
        height: s * 1.1,
        opacity,
        transform: [{ translateX }, { translateY }, { scaleX }],
      }
    ]}>
      {/* 尾扇 */}
      <Animated.View style={[styles.tailSection, { left: s * 2.4, top: s * 0.35, transform: [{ rotate: tailRotate }] }]}>
        <View style={[styles.tailFan, { width: s * 0.12, height: s * 0.35, backgroundColor: c.bodyDark }]} />
        <View style={[styles.tailFanCenter, { width: s * 0.1, height: s * 0.28, backgroundColor: c.body }]} />
        <View style={[styles.tailFan, { top: s * 0.1, width: s * 0.12, height: s * 0.35, backgroundColor: c.bodyDark }]} />
      </Animated.View>

      {/* 腹部 */}
      <View style={[styles.abdomen, { left: s * 0.8, top: s * 0.38 }]}>
        {[0, 1, 2, 3, 4].map((i) => (
          <View key={i} style={[
            styles.abSegment,
            {
              left: i * s * 0.32,
              width: s * 0.35,
              height: s * 0.32,
              backgroundColor: i % 2 === 0 ? c.body : c.bodyLight,
            }
          ]} />
        ))}
      </View>

      {/* 头胸部 */}
      <View style={[styles.thorax, { left: 0, top: s * 0.08, width: s * 0.9, height: s * 0.65, backgroundColor: c.bodyDark }]}>
        <View style={[styles.thoraxHighlight, { backgroundColor: c.bodyLight }]} />
      </View>

      {/* 头部 */}
      <View style={[styles.head, { left: -s * 0.08, top: s * 0.2, width: s * 0.35, height: s * 0.4, backgroundColor: c.bodyDark }]}>
        {/* 额剑 */}
        <View style={[styles.rostrum, { left: -s * 0.06, width: s * 0.018, height: s * 0.18, backgroundColor: c.bodyDark }]} />
        {/* 眼睛 */}
        <View style={[styles.eye, { left: s * 0.02, top: -s * 0.04, width: s * 0.1, height: s * 0.1, backgroundColor: '#0A0A0A' }]} />
        <View style={[styles.eye, { right: s * 0.02, top: -s * 0.04, width: s * 0.1, height: s * 0.1, backgroundColor: '#0A0A0A' }]} />
        {/* 触须 */}
        <View style={[styles.antenna, { left: s * 0.06, width: s * 0.012, height: s * 0.5, backgroundColor: c.bodyDark }]} />
        <View style={[styles.antenna, { right: s * 0.06, width: s * 0.012, height: s * 0.5, backgroundColor: c.bodyDark }]} />
      </View>

      {/* 大钳子 */}
      <Animated.View style={[styles.clawSection, { left: -s * 0.18, top: s * 0.75, transform: [{ rotate: clawRotate }] }]}>
        <View style={[styles.clawArm, { width: s * 0.18, height: s * 0.12, backgroundColor: c.claw }]} />
        <View style={[styles.clawPalm, { left: s * 0.14, width: s * 0.22, height: s * 0.28, backgroundColor: c.claw }]} />
        <View style={[styles.clawFinger, { left: s * 0.32, top: -s * 0.02, width: s * 0.2, height: s * 0.1, backgroundColor: c.clawDark }]} />
        <View style={[styles.clawFinger, { left: s * 0.32, bottom: -s * 0.02, width: s * 0.18, height: s * 0.08, backgroundColor: c.clawDark }]} />
      </Animated.View>

      {/* 小钳子 */}
      <Animated.View style={[styles.clawSection, { left: -s * 0.15, top: s * 0.08, transform: [{ rotate: clawRotate }] }]}>
        <View style={[styles.clawArm, { width: s * 0.14, height: s * 0.09, backgroundColor: c.claw }]} />
        <View style={[styles.clawPalmSmall, { left: s * 0.1, width: s * 0.15, height: s * 0.18, backgroundColor: c.claw }]} />
        <View style={[styles.clawFinger, { left: s * 0.22, top: -s * 0.015, width: s * 0.15, height: s * 0.07, backgroundColor: c.clawDark }]} />
      </Animated.View>

      {/* 步足 */}
      <View style={[styles.legs, { left: s * 0.12, top: s * 0.75 }]}>
        {[0, 1, 2, 3].map((i) => (
          <View key={i} style={[styles.leg, { left: i * s * 0.18, width: s * 0.015, height: s * 0.22, backgroundColor: c.body }]} />
        ))}
      </View>

      {/* 游泳足 */}
      <View style={[styles.swimmerets, { left: s * 0.9, top: s * 0.68 }]}>
        {[0, 1, 2, 3].map((i) => (
          <View key={i} style={[styles.swimmeret, { left: i * s * 0.32, width: s * 0.06, height: s * 0.1, backgroundColor: c.under }]} />
        ))}
      </View>
    </Animated.View>
  );
};

// 气泡
const Bubble = ({ x, delay, size }: { x: number; delay: number; size: number }) => {
  const translateY = useRef(new Animated.Value(0)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(0.5)).current;

  useEffect(() => {
    const duration = 8000 + Math.random() * 5000;
    Animated.loop(
      Animated.sequence([
        Animated.delay(delay),
        Animated.parallel([
          Animated.timing(translateY, { toValue: -POND_HEIGHT - 60, duration, useNativeDriver: true }),
          Animated.timing(opacity, { toValue: 0.3, duration: 600, useNativeDriver: true }),
          Animated.timing(scale, { toValue: 1, duration: 1000, useNativeDriver: true }),
        ]),
        Animated.timing(opacity, { toValue: 0, duration: 500, useNativeDriver: true }),
      ])
    ).start();
  }, []);

  return (
    <Animated.View style={{
      position: 'absolute', left: x, bottom: 15,
      width: size, height: size, borderRadius: size / 2,
      backgroundColor: 'rgba(180, 210, 230, 0.1)',
      borderWidth: 0.6, borderColor: 'rgba(180, 210, 230, 0.15)',
      opacity, transform: [{ translateY }, { scale }],
    }} />
  );
};

// 水面光线
const LightRay = ({ x, delay }: { x: number; delay: number }) => {
  const opacity = useRef(new Animated.Value(0.05)).current;
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.delay(delay),
        Animated.timing(opacity, { toValue: 0.12, duration: 4000, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 0.05, duration: 4000, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ])
    ).start();
  }, []);
  return <Animated.View style={{ position: 'absolute', top: 0, left: x, width: 1, height: 80, backgroundColor: 'rgba(160, 200, 220, 0.1)', opacity }} />;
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
    <Animated.View style={{ position: 'absolute', bottom: 10, left: x, width: 3, height: 25, backgroundColor: '#1A4538', borderRadius: 1.5, transform: [{ rotate }] }} />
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
    else if (totalStaked < 1000) { count = Math.min(4, Math.max(2, Math.floor(totalStaked / 250))); normalCount = Math.floor(count * 0.6); goldenCount = count - normalCount; }
    else if (totalStaked < 5000) { count = Math.min(5, Math.max(3, Math.floor(totalStaked / 800))); normalCount = Math.floor(count * 0.4); goldenCount = Math.floor(count * 0.4); rainbowCount = count - normalCount - goldenCount; }
    else { count = Math.min(6, Math.max(4, Math.floor(totalStaked / 1000))); normalCount = Math.floor(count * 0.3); goldenCount = Math.floor(count * 0.4); rainbowCount = count - normalCount - goldenCount; }
    return { count, types: { normal: normalCount, golden: goldenCount, rainbow: rainbowCount } };
  }, [totalStaked]);

  const lobsterPositions = useMemo(() => {
    const positions: Array<{ x: number; y: number; type: LobsterType; size: number }> = [];
    const { types } = lobsterConfig;
    const margin = 50;
    for (let i = 0; i < types.normal; i++) positions.push({ x: margin + Math.random() * (width - margin * 2), y: 60 + Math.random() * (POND_HEIGHT - 130), type: 'normal', size: 55 + Math.random() * 8 });
    for (let i = 0; i < types.golden; i++) positions.push({ x: margin + Math.random() * (width - margin * 2), y: 50 + Math.random() * (POND_HEIGHT - 110), type: 'golden', size: 58 + Math.random() * 7 });
    for (let i = 0; i < types.rainbow; i++) positions.push({ x: margin + Math.random() * (width - margin * 2), y: 45 + Math.random() * (POND_HEIGHT - 100), type: 'rainbow', size: 60 + Math.random() * 8 });
    return positions;
  }, [lobsterConfig]);

  const bubbles = useMemo(() => Array.from({ length: isActive ? 6 : 2 }, (_, i) => ({ id: i, x: 25 + Math.random() * (width - 50), delay: i * 800 + Math.random() * 500, size: 2.5 + Math.random() * 3.5 })), [isActive]);
  const lightRays = useMemo(() => Array.from({ length: 4 }, (_, i) => ({ id: i, x: 35 + i * (width / 4) + Math.random() * 15, delay: i * 600 })), []);
  const seaweeds = useMemo(() => Array.from({ length: 4 }, (_, i) => ({ id: i, x: 12 + i * (width / 3.5) + Math.random() * 10, delay: i * 500 })), []);

  return (
    <View style={styles.container}>
      {/* 水体背景 */}
      <View style={styles.waterBg}>
        <View style={[styles.waterLayer, { bottom: 0, height: '70%', backgroundColor: '#071820' }]} />
        <View style={[styles.waterLayer, { top: '15%', height: '55%', backgroundColor: '#0A2838' }]} />
        <View style={[styles.waterLayer, { top: 0, height: '40%', backgroundColor: '#0D3848' }]} />
        <View style={[styles.waterLayer, { top: 0, height: '20%', backgroundColor: '#104858' }]} />
      </View>

      {/* 光线 */}
      {lightRays.map((ray) => <LightRay key={ray.id} x={ray.x} delay={ray.delay} />)}

      {/* 水草 */}
      {seaweeds.map((sw) => <Seaweed key={sw.id} x={sw.x} delay={sw.delay} />)}

      {/* 海底 */}
      <View style={styles.floor} />

      {/* 龙虾 */}
      {lobsterPositions.map((pos, idx) => <RealLobster key={idx} id={idx} type={pos.type} size={pos.size} startX={pos.x} startY={pos.y} delay={idx * 200 + Math.random() * 150} isActive={isActive} />)}

      {/* 气泡 */}
      {bubbles.map((b) => <Bubble key={b.id} x={b.x} delay={b.delay} size={b.size} />)}

      {/* 空状态 */}
      {totalStaked <= 0 && <View style={styles.empty}><View style={styles.emptyLobster} /></View>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { width: '100%', height: POND_HEIGHT, overflow: 'hidden', backgroundColor: 'transparent' },
  waterBg: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 },
  waterLayer: { position: 'absolute', left: 0, right: 0 },
  floor: { position: 'absolute', bottom: 0, left: 0, right: 0, height: 14, backgroundColor: '#081210' },
  empty: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, justifyContent: 'center', alignItems: 'center' },
  emptyLobster: { width: 50, height: 16, backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 8 },

  // 龙虾
  lobster: { position: 'absolute' },
  
  // 尾部
  tailSection: { position: 'absolute' },
  tailFan: { position: 'absolute', borderRadius: 4 },
  tailFanCenter: { position: 'absolute', left: 3, borderRadius: 3 },
  
  // 腹部
  abdomen: { position: 'absolute', flexDirection: 'row' },
  abSegment: { position: 'absolute', borderRadius: 4 },
  
  // 头胸部
  thorax: { position: 'absolute', borderRadius: 12 },
  thoraxHighlight: { position: 'absolute', top: 4, left: 6, width: 10, height: 5, borderRadius: 2.5, opacity: 0.2 },
  
  // 头部
  head: { position: 'absolute', borderRadius: 10 },
  rostrum: { position: 'absolute', top: '30%', borderRadius: 1 },
  eye: { position: 'absolute', borderRadius: 5 },
  antenna: { position: 'absolute', top: -10, borderRadius: 0.5 },
  
  // 钳子
  clawSection: { position: 'absolute' },
  clawArm: { borderRadius: 3 },
  clawPalm: { position: 'absolute', top: -6, borderRadius: 6 },
  clawPalmSmall: { position: 'absolute', top: -4, borderRadius: 4 },
  clawFinger: { position: 'absolute', borderRadius: 2 },
  
  // 步足
  legs: { position: 'absolute', flexDirection: 'row' },
  leg: { position: 'absolute', bottom: 0, borderRadius: 1 },
  
  // 游泳足
  swimmerets: { position: 'absolute', flexDirection: 'row' },
  swimmeret: { position: 'absolute', borderRadius: 2, opacity: 0.55 },
});
