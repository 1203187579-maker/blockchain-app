import React, { useEffect, useRef, useMemo } from 'react';
import { View, StyleSheet, Dimensions, Animated, Easing, Image } from 'react-native';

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

// 真实龙虾图片组件
const RealLobster: React.FC<LobsterProps> = ({ type, size, startX, startY, delay, isActive }) => {
  const translateX = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(0)).current;
  const rotate = useRef(new Animated.Value(0)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  const scaleX = useRef(new Animated.Value(1)).current;
  
  const direction = useRef(Math.random() > 0.5 ? 1 : -1).current;
  const speed = useRef(6000 + Math.random() * 4000).current;
  const swimDist = useRef(35 + Math.random() * 45).current;
  const verticalDist = useRef(12 + Math.random() * 12).current;

  useEffect(() => {
    if (!isActive) return;

    Animated.sequence([
      Animated.delay(delay),
      Animated.timing(opacity, { toValue: 1, duration: 800, useNativeDriver: true }),
    ]).start();

    // 游动
    Animated.loop(
      Animated.sequence([
        Animated.timing(translateX, { toValue: swimDist * direction, duration: speed, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(translateX, { toValue: -swimDist * direction, duration: speed, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ])
    ).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(translateY, { toValue: -verticalDist, duration: 3500, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(translateY, { toValue: verticalDist, duration: 3500, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ])
    ).start();

    // 轻微摇摆
    Animated.loop(
      Animated.sequence([
        Animated.timing(rotate, { toValue: 1, duration: 2000, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(rotate, { toValue: -1, duration: 2000, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ])
    ).start();

    scaleX.setValue(direction === 1 ? 1 : -1);
  }, [isActive]);

  const rotateValue = rotate.interpolate({ inputRange: [-1, 0, 1], outputRange: ['-8deg', '0deg', '8deg'] });

  // 根据类型选择不同的龙虾图片
  const getLobsterImage = () => {
    switch (type) {
      case 'golden':
        return 'https://images.unsplash.com/photo-1559737558-2f5a35f4523b?w=400&h=300&fit=crop&q=80'; // 金龙虾
      case 'rainbow':
        return 'https://images.unsplash.com/photo-1544928147-79a2dbc1f389?w=400&h=300&fit=crop&q=80'; // 红龙虾
      default:
        return 'https://images.unsplash.com/photo-1559737558-2f5a35f4523b?w=400&h=300&fit=crop&q=80'; // 普通龙虾
    }
  };

  if (!isActive) return null;

  return (
    <Animated.View style={[
      styles.lobster,
      {
        left: startX,
        top: startY,
        width: size * 2.5,
        height: size,
        opacity,
        transform: [{ translateX }, { translateY }, { scaleX }, { rotate: rotateValue }],
      }
    ]}>
      <Image
        source={{ uri: getLobsterImage() }}
        style={styles.lobsterImage}
        resizeMode="contain"
      />
    </Animated.View>
  );
};

// 气泡
const Bubble = ({ x, delay, size }: { x: number; delay: number; size: number }) => {
  const translateY = useRef(new Animated.Value(0)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(0.5)).current;

  useEffect(() => {
    const duration = 9000 + Math.random() * 6000;
    Animated.loop(
      Animated.sequence([
        Animated.delay(delay),
        Animated.parallel([
          Animated.timing(translateY, { toValue: -POND_HEIGHT - 80, duration, useNativeDriver: true }),
          Animated.timing(opacity, { toValue: 0.35, duration: 800, useNativeDriver: true }),
          Animated.timing(scale, { toValue: 1, duration: 1200, useNativeDriver: true }),
        ]),
        Animated.timing(opacity, { toValue: 0, duration: 600, useNativeDriver: true }),
      ])
    ).start();
  }, []);

  return (
    <Animated.View style={{
      position: 'absolute', left: x, bottom: 18,
      width: size, height: size, borderRadius: size / 2,
      backgroundColor: 'rgba(160, 200, 220, 0.1)',
      borderWidth: 0.5, borderColor: 'rgba(160, 200, 220, 0.15)',
      opacity, transform: [{ translateY }, { scale }],
    }} />
  );
};

// 水面光线
const LightRay = ({ x, delay }: { x: number; delay: number }) => {
  const opacity = useRef(new Animated.Value(0.04)).current;
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.delay(delay),
        Animated.timing(opacity, { toValue: 0.1, duration: 5000, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 0.04, duration: 5000, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ])
    ).start();
  }, []);
  return <Animated.View style={{ position: 'absolute', top: 0, left: x, width: 1, height: 100, backgroundColor: 'rgba(140, 180, 200, 0.08)', opacity }} />;
};

// 水草
const Seaweed = ({ x, delay }: { x: number; delay: number }) => {
  const sway = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.delay(delay),
        Animated.timing(sway, { toValue: 1, duration: 6000, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(sway, { toValue: -1, duration: 6000, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ])
    ).start();
  }, []);
  const rotate = sway.interpolate({ inputRange: [-1, 0, 1], outputRange: ['-4deg', '0deg', '4deg'] });
  return (
    <Animated.View style={{ position: 'absolute', bottom: 12, left: x, width: 3, height: 35, backgroundColor: '#14382F', borderRadius: 1.5, transform: [{ rotate }] }}>
      <View style={{ position: 'absolute', bottom: 0, width: 2, height: 28, backgroundColor: '#1A4838', borderRadius: 1 }} />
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
    if (totalStaked < 100) { count = Math.min(2, Math.max(1, Math.floor(totalStaked / 50))); normalCount = count; }
    else if (totalStaked < 1000) { count = Math.min(3, Math.max(2, Math.floor(totalStaked / 300))); normalCount = Math.floor(count * 0.6); goldenCount = count - normalCount; }
    else if (totalStaked < 5000) { count = Math.min(4, Math.max(3, Math.floor(totalStaked / 1000))); normalCount = Math.floor(count * 0.4); goldenCount = Math.floor(count * 0.4); rainbowCount = count - normalCount - goldenCount; }
    else { count = Math.min(5, Math.max(4, Math.floor(totalStaked / 1200))); normalCount = Math.floor(count * 0.3); goldenCount = Math.floor(count * 0.4); rainbowCount = count - normalCount - goldenCount; }
    return { count, types: { normal: normalCount, golden: goldenCount, rainbow: rainbowCount } };
  }, [totalStaked]);

  const lobsterPositions = useMemo(() => {
    const positions: Array<{ x: number; y: number; type: LobsterType; size: number }> = [];
    const { types } = lobsterConfig;
    const margin = 55;
    for (let i = 0; i < types.normal; i++) positions.push({ x: margin + Math.random() * (width - margin * 2), y: 60 + Math.random() * (POND_HEIGHT - 130), type: 'normal', size: 70 + Math.random() * 15 });
    for (let i = 0; i < types.golden; i++) positions.push({ x: margin + Math.random() * (width - margin * 2), y: 50 + Math.random() * (POND_HEIGHT - 110), type: 'golden', size: 80 + Math.random() * 15 });
    for (let i = 0; i < types.rainbow; i++) positions.push({ x: margin + Math.random() * (width - margin * 2), y: 45 + Math.random() * (POND_HEIGHT - 100), type: 'rainbow', size: 85 + Math.random() * 15 });
    return positions;
  }, [lobsterConfig]);

  const bubbles = useMemo(() => Array.from({ length: isActive ? 6 : 2 }, (_, i) => ({ id: i, x: 20 + Math.random() * (width - 40), delay: i * 900 + Math.random() * 500, size: 2.5 + Math.random() * 4 })), [isActive]);
  const lightRays = useMemo(() => Array.from({ length: 4 }, (_, i) => ({ id: i, x: 30 + i * (width / 4) + Math.random() * 20, delay: i * 800 })), []);
  const seaweeds = useMemo(() => Array.from({ length: 5 }, (_, i) => ({ id: i, x: 10 + i * (width / 4) + Math.random() * 15, delay: i * 600 })), []);

  return (
    <View style={styles.container}>
      {/* 水体背景 */}
      <View style={styles.waterBg}>
        <View style={[styles.waterLayer, { bottom: 0, height: '75%', backgroundColor: '#061518' }]} />
        <View style={[styles.waterLayer, { top: '12%', height: '60%', backgroundColor: '#092530' }]} />
        <View style={[styles.waterLayer, { top: 0, height: '45%', backgroundColor: '#0C3540' }]} />
        <View style={[styles.waterLayer, { top: 0, height: '25%', backgroundColor: '#0F4550' }]} />
      </View>

      {/* 光线 */}
      {lightRays.map((ray) => <LightRay key={ray.id} x={ray.x} delay={ray.delay} />)}

      {/* 水草 */}
      {seaweeds.map((sw) => <Seaweed key={sw.id} x={sw.x} delay={sw.delay} />)}

      {/* 海底 */}
      <View style={styles.floor} />

      {/* 龙虾 */}
      {lobsterPositions.map((pos, idx) => <RealLobster key={idx} id={idx} type={pos.type} size={pos.size} startX={pos.x} startY={pos.y} delay={idx * 300 + Math.random() * 200} isActive={isActive} />)}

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
  floor: { position: 'absolute', bottom: 0, left: 0, right: 0, height: 16, backgroundColor: '#051008' },
  empty: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, justifyContent: 'center', alignItems: 'center' },
  emptyLobster: { width: 60, height: 20, backgroundColor: 'rgba(255,255,255,0.04)', borderRadius: 10 },

  // 龙虾
  lobster: { position: 'absolute' },
  lobsterImage: { width: '100%', height: '100%' },
});
