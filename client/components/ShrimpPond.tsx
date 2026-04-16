import React, { useEffect, useRef, useMemo } from 'react';
import { View, StyleSheet, Dimensions, Animated, Easing } from 'react-native';

const { width } = Dimensions.get('window');
const POND_HEIGHT = 320;

type ShrimpType = 'normal' | 'golden' | 'rainbow';

// 动漫风格的虾
const AnimeShrimp: React.FC<{ type: ShrimpType; size: number; startX: number; startY: number; delay: number; isActive: boolean }> = ({ type, size, startX, startY, delay, isActive }) => {
  const translateX = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(0)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  const bounce = useRef(new Animated.Value(0)).current;
  const direction = useRef(Math.random() > 0.5 ? 1 : -1).current;
  const speed = useRef(4000 + Math.random() * 3000).current;
  const swimDist = useRef(40 + Math.random() * 50).current;
  const verticalDist = useRef(10 + Math.random() * 15).current;

  useEffect(() => {
    if (!isActive) return;

    // 入场动画
    Animated.sequence([
      Animated.delay(delay),
      Animated.parallel([
        Animated.timing(opacity, { toValue: 1, duration: 500, useNativeDriver: true }),
        Animated.spring(bounce, { toValue: 1, friction: 3, tension: 100, useNativeDriver: true }),
      ]),
    ]).start();

    // 游动动画
    Animated.loop(Animated.sequence([
      Animated.timing(translateX, { toValue: swimDist * direction, duration: speed, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      Animated.timing(translateX, { toValue: -swimDist * direction, duration: speed, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
    ])).start();

    // 上下浮动
    Animated.loop(Animated.sequence([
      Animated.timing(translateY, { toValue: -verticalDist, duration: 3000, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      Animated.timing(translateY, { toValue: verticalDist, duration: 3000, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
    ])).start();
  }, [isActive]);

  const getColors = () => {
    switch (type) {
      case 'golden':
        return { main: '#FFD700', light: '#FFF4B8', shadow: '#DAA520', accent: '#FFA500', blush: '#FFB6C1' };
      case 'rainbow':
        return { main: '#FF69B4', light: '#FFB6C1', shadow: '#DB7093', accent: '#DDA0DD', blush: '#FFC0CB' };
      default:
        return { main: '#87CEEB', light: '#B0E0E6', shadow: '#5F9EA0', accent: '#48D1CC', blush: '#FFB6C1' };
    }
  };

  const c = getColors();
  const flipX = direction === -1 ? -1 : 1;
  const bounceScale = bounce.interpolate({ inputRange: [0, 1], outputRange: [0.5, 1] });

  if (!isActive) return null;

  return (
    <Animated.View style={[styles.shrimpContainer, { left: startX, top: startY, opacity, transform: [{ translateX }, { translateY }, { scaleX: flipX }, { scaleY: bounceScale }] }]}>
      {/* 身体主体 - 圆润的椭圆形 */}
      <View style={[styles.body, { width: size * 2.5, height: size * 1.2, backgroundColor: c.main, borderRadius: size }]}>
        {/* 高光 */}
        <View style={[styles.highlight, { top: size * 0.1, left: size * 0.3, width: size * 0.8, height: size * 0.25, backgroundColor: c.light, borderRadius: size * 0.5 }]} />
        
        {/* 头部 */}
        <View style={[styles.head, { top: size * 0.15, left: size * 0.1, width: size * 0.9, height: size * 0.85, backgroundColor: c.main, borderRadius: size * 0.6 }]}>
          {/* 腮红 */}
          <View style={[styles.blush, { left: size * 0.05, top: size * 0.35, width: size * 0.18, height: size * 0.1, backgroundColor: c.blush, borderRadius: size * 0.1 }]} />
          <View style={[styles.blush, { right: size * 0.05, top: size * 0.35, width: size * 0.18, height: size * 0.1, backgroundColor: c.blush, borderRadius: size * 0.1 }]} />
          
          {/* 眼睛 - 大又萌 */}
          <View style={[styles.eye, { left: size * 0.12, top: size * 0.15, width: size * 0.22, height: size * 0.28, backgroundColor: '#FFFFFF', borderRadius: size * 0.15 }]}>
            <View style={[styles.pupil, { width: size * 0.14, height: size * 0.2, backgroundColor: '#2C1810', borderRadius: size * 0.1 }]}>
              <View style={[styles.eyeHighlight, { top: size * 0.02, left: size * 0.02, width: size * 0.05, height: size * 0.06, backgroundColor: '#FFFFFF', borderRadius: size * 0.03 }]} />
            </View>
          </View>
          <View style={[styles.eye, { right: size * 0.12, top: size * 0.15, width: size * 0.22, height: size * 0.28, backgroundColor: '#FFFFFF', borderRadius: size * 0.15 }]}>
            <View style={[styles.pupil, { width: size * 0.14, height: size * 0.2, backgroundColor: '#2C1810', borderRadius: size * 0.1 }]}>
              <View style={[styles.eyeHighlight, { top: size * 0.02, right: size * 0.02, width: size * 0.05, height: size * 0.06, backgroundColor: '#FFFFFF', borderRadius: size * 0.03 }]} />
            </View>
          </View>
          
          {/* 嘴巴 */}
          <View style={[styles.mouth, { bottom: size * 0.15, left: size * 0.35, width: size * 0.15, height: size * 0.06, backgroundColor: c.shadow, borderRadius: size * 0.05 }]} />
        </View>

        {/* 触须 - 弯弯的 */}
        <View style={[styles.antenna, { left: size * 0.15, top: -size * 0.15, width: size * 0.5, height: size * 0.35, borderLeftWidth: 2, borderBottomWidth: 2, borderColor: c.shadow, borderRadius: size * 0.3, transform: [{ rotate: '-30deg' }] }]} />
        <View style={[styles.antenna, { right: size * 0.15, top: -size * 0.15, width: size * 0.5, height: size * 0.35, borderRightWidth: 2, borderBottomWidth: 2, borderColor: c.shadow, borderRadius: size * 0.3, transform: [{ rotate: '30deg' }] }]} />

        {/* 背部条纹 */}
        <View style={[styles.stripe, { top: size * 0.3, left: size * 1.1, width: size * 0.08, height: size * 0.5, backgroundColor: c.shadow, borderRadius: size * 0.05 }]} />
        <View style={[styles.stripe, { top: size * 0.35, left: size * 1.4, width: size * 0.08, height: size * 0.4, backgroundColor: c.shadow, borderRadius: size * 0.05 }]} />
        <View style={[styles.stripe, { top: size * 0.4, left: size * 1.7, width: size * 0.08, height: size * 0.3, backgroundColor: c.shadow, borderRadius: size * 0.05 }]} />
      </View>

      {/* 尾巴 */}
      <View style={[styles.tail, { left: size * 2.4, top: size * 0.25, width: size * 0.4, height: size * 0.6, backgroundColor: c.light, borderRadius: size * 0.3, transform: [{ rotate: '15deg' }] }]}>
        <View style={[styles.tailFan, { top: -size * 0.15, left: -size * 0.05, width: size * 0.5, height: size * 0.25, backgroundColor: c.main, borderRadius: size * 0.15 }]} />
      </View>

      {/* 小脚 */}
      <View style={[styles.legs, { left: size * 0.3, top: size * 1.1 }]}>
        {[0, 1, 2].map(i => (
          <View key={i} style={[styles.leg, { left: i * size * 0.3, width: size * 0.15, height: size * 0.08, backgroundColor: c.shadow, borderRadius: size * 0.05 }]} />
        ))}
      </View>
    </Animated.View>
  );
};

// 可爱的气泡
const CuteBubble = ({ x, delay, size }: { x: number; delay: number; size: number }) => {
  const translateY = useRef(new Animated.Value(0)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  const wobble = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(Animated.sequence([
      Animated.delay(delay),
      Animated.parallel([
        Animated.timing(translateY, { toValue: -POND_HEIGHT - 30, duration: 6000 + Math.random() * 4000, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 0.6, duration: 800, useNativeDriver: true }),
        Animated.timing(wobble, { toValue: 1, duration: 1000, useNativeDriver: true }),
      ]),
      Animated.timing(opacity, { toValue: 0, duration: 300, useNativeDriver: true }),
    ])).start();
  }, []);

  const scale = wobble.interpolate({ inputRange: [0, 0.5, 1], outputRange: [1, 1.15, 1] });

  return (
    <Animated.View style={[styles.bubble, { left: x, bottom: 20, width: size, height: size, opacity, transform: [{ translateY }, { scale }] }]}>
      <View style={[styles.bubbleInner, { width: size * 0.5, height: size * 0.5, backgroundColor: 'rgba(255,255,255,0.8)', borderRadius: size * 0.25 }]} />
    </Animated.View>
  );
};

// 装饰性水草
const CuteSeaweed = ({ x, delay }: { x: number; delay: number }) => {
  const sway = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(Animated.sequence([
      Animated.delay(delay),
      Animated.timing(sway, { toValue: 1, duration: 5000, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      Animated.timing(sway, { toValue: -1, duration: 5000, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
    ])).start();
  }, []);

  const rotate = sway.interpolate({ inputRange: [-1, 0, 1], outputRange: ['-12deg', '0deg', '12deg'] });

  return (
    <Animated.View style={[styles.seaweedContainer, { left: x, bottom: 15, transform: [{ rotate }] }]}>
      <View style={[styles.seaweed, { width: 6, height: 50, backgroundColor: '#2E8B57', borderRadius: 3 }]} />
      <View style={[styles.seaweed, { left: 8, width: 5, height: 35, backgroundColor: '#3CB371', borderRadius: 2.5 }]} />
      <View style={[styles.seaweed, { left: -6, width: 4, height: 28, backgroundColor: '#66CDAA', borderRadius: 2 }]} />
    </Animated.View>
  );
};

// 漂浮的心形
const FloatingHeart = ({ x, delay }: { x: number; delay: number }) => {
  const translateY = useRef(new Animated.Value(0)).current;
  const translateX = useRef(new Animated.Value(0)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(Animated.sequence([
      Animated.delay(delay),
      Animated.parallel([
        Animated.spring(scale, { toValue: 1, friction: 2, tension: 40, useNativeDriver: true }),
        Animated.timing(translateY, { toValue: -80 - Math.random() * 40, duration: 3000, easing: Easing.linear, useNativeDriver: true }),
        Animated.timing(translateX, { toValue: (Math.random() - 0.5) * 30, duration: 3000, useNativeDriver: true }),
        Animated.sequence([
          Animated.timing(opacity, { toValue: 0.8, duration: 500, useNativeDriver: true }),
          Animated.timing(opacity, { toValue: 0, duration: 2500, useNativeDriver: true }),
        ]),
      ]),
    ])).start();
  }, []);

  return (
    <Animated.View style={[styles.heart, { left: x, bottom: 60, opacity, transform: [{ translateY }, { translateX }, { scale }] }]}>
      <View style={styles.heartShape} />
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
  const shrimpConfig = useMemo(() => {
    if (totalStaked <= 0) return { count: 0, types: { normal: 0, golden: 0, rainbow: 0 } };
    let count: number, normalCount = 0, goldenCount = 0, rainbowCount = 0;
    if (totalStaked < 100) { count = Math.min(2, Math.max(1, Math.floor(totalStaked / 40))); normalCount = count; }
    else if (totalStaked < 1000) { count = Math.min(4, Math.max(2, Math.floor(totalStaked / 250))); normalCount = Math.floor(count * 0.5); goldenCount = count - normalCount; }
    else if (totalStaked < 5000) { count = Math.min(5, Math.max(3, Math.floor(totalStaked / 800))); normalCount = Math.floor(count * 0.3); goldenCount = Math.floor(count * 0.4); rainbowCount = count - normalCount - goldenCount; }
    else { count = Math.min(6, Math.max(4, Math.floor(totalStaked / 900))); normalCount = Math.floor(count * 0.25); goldenCount = Math.floor(count * 0.4); rainbowCount = count - normalCount - goldenCount; }
    return { count, types: { normal: normalCount, golden: goldenCount, rainbow: rainbowCount } };
  }, [totalStaked]);

  const shrimpPositions = useMemo(() => {
    const positions: Array<{ x: number; y: number; type: ShrimpType; size: number }> = [];
    const { types } = shrimpConfig;
    const margin = 60;
    for (let i = 0; i < types.normal; i++) positions.push({ x: margin + Math.random() * (width - margin * 2), y: 50 + Math.random() * (POND_HEIGHT - 130), type: 'normal', size: 28 + Math.random() * 10 });
    for (let i = 0; i < types.golden; i++) positions.push({ x: margin + Math.random() * (width - margin * 2), y: 45 + Math.random() * (POND_HEIGHT - 120), type: 'golden', size: 32 + Math.random() * 10 });
    for (let i = 0; i < types.rainbow; i++) positions.push({ x: margin + Math.random() * (width - margin * 2), y: 40 + Math.random() * (POND_HEIGHT - 110), type: 'rainbow', size: 35 + Math.random() * 10 });
    return positions;
  }, [shrimpConfig]);

  const bubbles = useMemo(() => Array.from({ length: isActive ? 10 : 3 }, (_, i) => ({ id: i, x: 30 + Math.random() * (width - 60), delay: i * 700 + Math.random() * 500, size: 4 + Math.random() * 6 })), [isActive]);
  const seaweeds = useMemo(() => Array.from({ length: 6 }, (_, i) => ({ id: i, x: 15 + i * (width / 5.5) + Math.random() * 10, delay: i * 400 })), []);
  const hearts = useMemo(() => Array.from({ length: isActive && dailyReward > 0 ? 4 : 0 }, (_, i) => ({ id: i, x: 50 + i * (width / 5) + Math.random() * 30, delay: i * 1500 + Math.random() * 1000 })), [isActive, dailyReward]);

  return (
    <View style={styles.container}>
      {/* 渐变水底 */}
      <View style={styles.waterGradient}>
        <View style={[styles.gradientLayer, { backgroundColor: '#E0F7FA' }]} />
        <View style={[styles.gradientLayer, { top: '15%', backgroundColor: '#B2EBF2' }]} />
        <View style={[styles.gradientLayer, { top: '35%', backgroundColor: '#80DEEA' }]} />
        <View style={[styles.gradientLayer, { top: '55%', backgroundColor: '#4DD0E1' }]} />
      </View>
      
      {/* 光线效果 */}
      <View style={styles.lightRay} />
      <View style={[styles.lightRay, { left: '30%', width: 20, opacity: 0.3 }]} />
      <View style={[styles.lightRay, { left: '60%', width: 15, opacity: 0.25 }]} />
      
      {/* 水草 */}
      {seaweeds.map((sw) => <CuteSeaweed key={sw.id} x={sw.x} delay={sw.delay} />)}
      
      {/* 沙底 */}
      <View style={styles.sandBottom}>
        <View style={[styles.sand, { left: '5%' }]} />
        <View style={[styles.sand, { left: '25%' }]} />
        <View style={[styles.sand, { left: '50%' }]} />
        <View style={[styles.sand, { left: '75%' }]} />
        <View style={[styles.pebble, { left: '15%', bottom: 8 }]} />
        <View style={[styles.pebble, { left: '45%', bottom: 5 }]} />
        <View style={[styles.pebble, { left: '70%', bottom: 10 }]} />
      </View>
      
      {/* 虾 */}
      {shrimpPositions.map((pos, idx) => (
        <AnimeShrimp key={idx} type={pos.type} size={pos.size} startX={pos.x} startY={pos.y} delay={idx * 300 + Math.random() * 200} isActive={isActive} />
      ))}
      
      {/* 气泡 */}
      {bubbles.map((b) => <CuteBubble key={b.id} x={b.x} delay={b.delay} size={b.size} />)}
      
      {/* 漂浮的心 */}
      {hearts.map((h) => <FloatingHeart key={h.id} x={h.x} delay={h.delay} />)}
      
      {/* 空状态提示 */}
      {totalStaked <= 0 && (
        <View style={styles.emptyContainer}>
          <View style={styles.emptyText} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { width: '100%', height: POND_HEIGHT, overflow: 'hidden', backgroundColor: 'transparent' },
  waterGradient: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 },
  gradientLayer: { position: 'absolute', left: 0, right: 0, height: '25%' },
  lightRay: { position: 'absolute', top: 0, left: '15%', width: 30, height: '60%', backgroundColor: 'rgba(255,255,255,0.15)', transform: [{ skewX: '-20deg' }] },
  sandBottom: { position: 'absolute', bottom: 0, left: 0, right: 0, height: 35 },
  sand: { position: 'absolute', bottom: 5, width: 60, height: 12, backgroundColor: '#F5DEB3', borderRadius: 6, opacity: 0.6 },
  pebble: { position: 'absolute', width: 10, height: 8, backgroundColor: '#A9A9A9', borderRadius: 4, opacity: 0.5 },
  emptyContainer: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, justifyContent: 'center', alignItems: 'center' },
  emptyText: { width: 100, height: 20, backgroundColor: 'transparent' },
  
  // 虾样式
  shrimpContainer: { position: 'absolute', width: 140, height: 80 },
  body: { position: 'absolute', justifyContent: 'center', alignItems: 'center' },
  highlight: { position: 'absolute' },
  head: { position: 'absolute', justifyContent: 'center', alignItems: 'center' },
  blush: { position: 'absolute', opacity: 0.5 },
  eye: { position: 'absolute', justifyContent: 'center', alignItems: 'center' },
  pupil: { position: 'absolute', justifyContent: 'center', alignItems: 'center' },
  eyeHighlight: { position: 'absolute' },
  mouth: { position: 'absolute' },
  antenna: { position: 'absolute', backgroundColor: 'transparent' },
  stripe: { position: 'absolute' },
  tail: { position: 'absolute' },
  tailFan: { position: 'absolute' },
  legs: { position: 'absolute', flexDirection: 'row' },
  leg: { position: 'absolute' },
  
  // 气泡样式
  bubble: { position: 'absolute', backgroundColor: 'rgba(255,255,255,0.4)', borderRadius: 100, borderWidth: 1, borderColor: 'rgba(255,255,255,0.6)' },
  bubbleInner: { position: 'absolute', top: 2, left: 2 },
  
  // 水草样式
  seaweedContainer: { position: 'absolute', flexDirection: 'row', alignItems: 'flex-end' },
  seaweed: { position: 'absolute' },
  
  // 心形样式
  heart: { position: 'absolute' },
  heartShape: { width: 12, height: 12, backgroundColor: '#FF69B4', transform: [{ rotate: '-45deg' }] },
});
