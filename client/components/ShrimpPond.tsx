import React, { useEffect, useRef, useMemo } from 'react';
import { View, StyleSheet, Dimensions, Animated, Easing } from 'react-native';

const { width } = Dimensions.get('window');
const POND_HEIGHT = 300;

type ShrimpType = 'normal' | 'golden' | 'rainbow';

interface ShrimpProps {
  id: number;
  type: ShrimpType;
  size: number;
  startX: number;
  startY: number;
  delay: number;
  isActive: boolean;
}

// 真实感海虾组件
const RealShrimp: React.FC<ShrimpProps> = ({ type, size, startX, startY, delay, isActive }) => {
  const translateX = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(0)).current;
  const bodyWave = useRef(new Animated.Value(0)).current;
  const tailWave = useRef(new Animated.Value(0)).current;
  const legMove = useRef(new Animated.Value(0)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  const scaleX = useRef(new Animated.Value(1)).current;
  
  const direction = useRef(Math.random() > 0.5 ? 1 : -1).current;
  const speed = useRef(4000 + Math.random() * 3000).current;
  const swimDist = useRef(50 + Math.random() * 60).current;
  const verticalDist = useRef(15 + Math.random() * 15).current;

  useEffect(() => {
    if (!isActive) return;

    Animated.sequence([
      Animated.delay(delay),
      Animated.timing(opacity, { toValue: 1, duration: 500, useNativeDriver: true }),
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
        Animated.timing(translateY, { toValue: -verticalDist, duration: 2500 + Math.random() * 1000, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(translateY, { toValue: verticalDist, duration: 2500 + Math.random() * 1000, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ])
    ).start();

    // 身体波浪
    Animated.loop(
      Animated.sequence([
        Animated.timing(bodyWave, { toValue: 1, duration: 250, useNativeDriver: true }),
        Animated.timing(bodyWave, { toValue: -1, duration: 250, useNativeDriver: true }),
      ])
    ).start();

    // 尾部摆动
    Animated.loop(
      Animated.sequence([
        Animated.timing(tailWave, { toValue: 1, duration: 200, useNativeDriver: true }),
        Animated.timing(tailWave, { toValue: -1, duration: 200, useNativeDriver: true }),
      ])
    ).start();

    // 腿部划动
    Animated.loop(
      Animated.sequence([
        Animated.timing(legMove, { toValue: 1, duration: 180, useNativeDriver: true }),
        Animated.timing(legMove, { toValue: -1, duration: 180, useNativeDriver: true }),
      ])
    ).start();

    scaleX.setValue(direction === 1 ? 1 : -1);
  }, [isActive]);

  const bodyCurve = bodyWave.interpolate({ inputRange: [-1, 0, 1], outputRange: ['4deg', '0deg', '-4deg'] });
  const tailRotate = tailWave.interpolate({ inputRange: [-1, 0, 1], outputRange: ['-20deg', '0deg', '20deg'] });
  const legAngle = legMove.interpolate({ inputRange: [-1, 0, 1], outputRange: ['15deg', '0deg', '-15deg'] });

  // 真实虾的颜色
  const getColors = () => {
    switch (type) {
      case 'golden':
        return {
          body: '#E8A848',
          bodyLight: '#F5C878',
          bodyDark: '#C87820',
          shell: '#D89030',
          under: '#F8E8C8',
          eye: '#101008',
          spot: '#B06010',
          leg: '#C07820',
        };
      case 'rainbow':
        return {
          body: '#E87080',
          bodyLight: '#F898A8',
          bodyDark: '#C04050',
          shell: '#D05060',
          under: '#F8D0D8',
          eye: '#101008',
          spot: '#A02030',
          leg: '#B05050',
        };
      default:
        return {
          body: '#D89050',      // 真实虾肉色
          bodyLight: '#F0B878', // 浅色
          bodyDark: '#A85828',  // 深色条纹
          shell: '#C87830',     // 甲壳色
          under: '#F8E0B8',     // 腹部
          eye: '#080808',       // 眼睛
          spot: '#803010',      // 斑点
          leg: '#A86028',       // 腿
        };
    }
  };

  const c = getColors();
  const s = size;

  if (!isActive) return null;

  return (
    <Animated.View style={[
      styles.shrimp,
      {
        left: startX,
        top: startY,
        width: s * 2.8,
        height: s * 0.9,
        opacity,
        transform: [{ translateX }, { translateY }, { scaleX }, { rotate: bodyCurve }],
      }
    ]}>
      {/* 尾扇 */}
      <Animated.View style={[styles.tailFan, { left: s * 2.0, top: s * 0.15, transform: [{ rotate: tailRotate }] }]}>
        {/* 尾节 */}
        <View style={[styles.tailSeg, { left: 0, width: s * 0.4, height: s * 0.35, backgroundColor: c.body }]}>
          <View style={[styles.tailHighlight, { backgroundColor: c.bodyLight }]} />
        </View>
        <View style={[styles.tailSeg, { left: s * 0.15, width: s * 0.35, height: s * 0.32, backgroundColor: c.bodyDark }]}>
          <View style={[styles.tailHighlight, { backgroundColor: c.bodyLight, width: s * 0.1 }]} />
        </View>
        {/* 扇叶 */}
        <View style={[styles.fanOuter, { backgroundColor: c.bodyDark, transform: [{ rotate: '-30deg' }] }]} />
        <View style={[styles.fanCenter, { backgroundColor: c.body }]} />
        <View style={[styles.fanOuter, { backgroundColor: c.bodyDark, transform: [{ rotate: '30deg' }] }]} />
      </Animated.View>

      {/* 腹部（多节） */}
      <View style={[styles.abdomen, { left: s * 0.6, top: s * 0.2, width: s * 1.5, height: s * 0.5 }]}>
        {[0, 1, 2, 3, 4].map((i) => (
          <View key={i} style={[
            styles.abSeg,
            {
              left: i * s * 0.28,
              width: s * 0.32,
              height: s * 0.42,
              backgroundColor: i % 2 === 0 ? c.body : c.bodyLight,
              borderRadius: s * 0.08,
            }
          ]}>
            <View style={[styles.abLine, { backgroundColor: c.bodyDark }]} />
          </View>
        ))}
      </View>

      {/* 头胸部 */}
      <View style={[styles.thorax, { left: 0, top: 0, width: s * 0.85, height: s * 0.7, backgroundColor: c.shell, borderRadius: s * 0.25 }]}>
        {/* 甲壳纹理 */}
        <View style={[styles.shellLine, { backgroundColor: c.bodyDark, top: s * 0.18 }]} />
        <View style={[styles.shellLine, { backgroundColor: c.bodyDark, top: s * 0.38 }]} />
        {/* 斑点 */}
        <View style={[styles.bodySpot, { backgroundColor: c.spot, left: s * 0.15, top: s * 0.25 }]} />
        <View style={[styles.bodySpot, { backgroundColor: c.spot, left: s * 0.45, top: s * 0.35, width: s * 0.03, height: s * 0.03 }]} />
        {/* 高光 */}
        <View style={[styles.thoraxHighlight, { backgroundColor: c.bodyLight }]} />
      </View>

      {/* 头部 */}
      <View style={[styles.head, { left: -s * 0.12, top: s * 0.15, width: s * 0.45, height: s * 0.45, backgroundColor: c.shell, borderRadius: s * 0.15 }]}>
        {/* 额剑 */}
        <View style={[styles.rostrum, { backgroundColor: c.bodyDark, left: -s * 0.08, width: s * 0.02, height: s * 0.2 }]} />
        {/* 眼睛 */}
        <View style={[styles.eye, { left: s * 0.05, top: -s * 0.02, width: s * 0.12, height: s * 0.12, borderRadius: s * 0.06, backgroundColor: c.eye }]}>
          <View style={[styles.eyeShine, { width: s * 0.04, height: s * 0.04, borderRadius: s * 0.02 }]} />
        </View>
        <View style={[styles.eye, { right: s * 0.05, top: -s * 0.02, width: s * 0.12, height: s * 0.12, borderRadius: s * 0.06, backgroundColor: c.eye }]}>
          <View style={[styles.eyeShine, { width: s * 0.04, height: s * 0.04, borderRadius: s * 0.02 }]} />
        </View>
        {/* 触须 */}
        <View style={[styles.antenna, { left: s * 0.08, backgroundColor: c.leg, width: s * 0.015, height: s * 0.6 }]} />
        <View style={[styles.antenna, { right: s * 0.08, backgroundColor: c.leg, width: s * 0.015, height: s * 0.6 }]} />
        <View style={[styles.antennaShort, { left: s * 0.12, backgroundColor: c.leg, width: s * 0.012, height: s * 0.3 }]} />
        <View style={[styles.antennaShort, { right: s * 0.12, backgroundColor: c.leg, width: s * 0.012, height: s * 0.3 }]} />
      </View>

      {/* 腹部条纹（浅色腹部） */}
      <View style={[styles.underbelly, { left: s * 0.2, top: s * 0.55, width: s * 2.0, height: s * 0.18, backgroundColor: c.under }]} />

      {/* 步足 */}
      <Animated.View style={[styles.legs, { left: s * 0.15, top: s * 0.6, transform: [{ rotate: legAngle }] }]}>
        {[0, 1, 2, 3, 4].map((i) => (
          <View key={i} style={[
            styles.leg,
            {
              left: i * s * 0.35,
              backgroundColor: c.leg,
              width: s * 0.018,
              height: s * 0.25,
            }
          ]}>
            <View style={[styles.legSegment, { backgroundColor: c.leg }]} />
          </View>
        ))}
      </Animated.View>

      {/* 游泳足（腹部下方） */}
      <View style={[styles.swimmerets, { left: s * 0.8, top: s * 0.65 }]}>
        {[0, 1, 2, 3].map((i) => (
          <View key={i} style={[
            styles.swimmeret,
            {
              left: i * s * 0.28,
              backgroundColor: c.under,
              width: s * 0.08,
              height: s * 0.12,
            }
          ]} />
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
    const duration = 7000 + Math.random() * 4000;
    Animated.loop(
      Animated.sequence([
        Animated.delay(delay),
        Animated.parallel([
          Animated.timing(translateY, { toValue: -POND_HEIGHT - 80, duration, useNativeDriver: true }),
          Animated.timing(opacity, { toValue: 0.35, duration: 500, useNativeDriver: true }),
          Animated.timing(scale, { toValue: 1, duration: 800, useNativeDriver: true }),
          Animated.loop(Animated.sequence([
            Animated.timing(translateX, { toValue: 5, duration: 1200, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
            Animated.timing(translateX, { toValue: -5, duration: 1200, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
          ])),
        ]),
        Animated.timing(opacity, { toValue: 0, duration: 400, useNativeDriver: true }),
      ])
    ).start();
  }, []);

  return (
    <Animated.View style={{
      position: 'absolute', left: x, bottom: 20,
      width: size, height: size, borderRadius: size / 2,
      backgroundColor: 'rgba(180, 210, 230, 0.12)',
      borderWidth: 0.8, borderColor: 'rgba(180, 210, 230, 0.2)',
      opacity, transform: [{ translateY }, { translateX }, { scale }],
    }}>
      <View style={{ position: 'absolute', top: 1.5, left: 1.5, width: size * 0.25, height: size * 0.18, backgroundColor: 'rgba(255,255,255,0.35)', borderRadius: 2 }} />
    </Animated.View>
  );
};

// 水面光线
const LightRay = ({ x, delay }: { x: number; delay: number }) => {
  const opacity = useRef(new Animated.Value(0.06)).current;
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.delay(delay),
        Animated.timing(opacity, { toValue: 0.15, duration: 3500, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 0.06, duration: 3500, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ])
    ).start();
  }, []);
  return <Animated.View style={{ position: 'absolute', top: 0, left: x, width: 1.5, height: 100, backgroundColor: 'rgba(160, 200, 220, 0.12)', transform: [{ rotate: '10deg' }], opacity }} />;
};

// 水草
const Seaweed = ({ x, delay }: { x: number; delay: number }) => {
  const sway = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.delay(delay),
        Animated.timing(sway, { toValue: 1, duration: 4500, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(sway, { toValue: -1, duration: 4500, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ])
    ).start();
  }, []);
  const rotate = sway.interpolate({ inputRange: [-1, 0, 1], outputRange: ['-4deg', '0deg', '4deg'] });
  return (
    <Animated.View style={{ position: 'absolute', bottom: 12, left: x, width: 4, height: 30, backgroundColor: '#1A4538', borderRadius: 2, transform: [{ rotate }] }}>
      <View style={{ position: 'absolute', bottom: 0, width: 4, height: 25, backgroundColor: '#1F5040', borderRadius: 2, opacity: 0.75 }} />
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
    if (totalStaked < 100) { count = Math.min(3, Math.max(1, Math.floor(totalStaked / 35))); normalCount = count; }
    else if (totalStaked < 1000) { count = Math.min(5, Math.max(3, Math.floor(totalStaked / 180))); normalCount = Math.floor(count * 0.6); goldenCount = count - normalCount; }
    else if (totalStaked < 5000) { count = Math.min(7, Math.max(4, Math.floor(totalStaked / 600))); normalCount = Math.floor(count * 0.4); goldenCount = Math.floor(count * 0.4); rainbowCount = count - normalCount - goldenCount; }
    else { count = Math.min(9, Math.max(5, Math.floor(totalStaked / 700))); normalCount = Math.floor(count * 0.3); goldenCount = Math.floor(count * 0.4); rainbowCount = count - normalCount - goldenCount; }
    return { count, types: { normal: normalCount, golden: goldenCount, rainbow: rainbowCount } };
  }, [totalStaked]);

  const shrimpPositions = useMemo(() => {
    const positions: Array<{ x: number; y: number; type: ShrimpType; size: number }> = [];
    const { types } = shrimpConfig;
    const margin = 45;
    for (let i = 0; i < types.normal; i++) positions.push({ x: margin + Math.random() * (width - margin * 2), y: 55 + Math.random() * (POND_HEIGHT - 115), type: 'normal', size: 75 + Math.random() * 12 });
    for (let i = 0; i < types.golden; i++) positions.push({ x: margin + Math.random() * (width - margin * 2), y: 45 + Math.random() * (POND_HEIGHT - 95), type: 'golden', size: 80 + Math.random() * 10 });
    for (let i = 0; i < types.rainbow; i++) positions.push({ x: margin + Math.random() * (width - margin * 2), y: 35 + Math.random() * (POND_HEIGHT - 80), type: 'rainbow', size: 85 + Math.random() * 10 });
    return positions;
  }, [shrimpConfig]);

  const bubbles = useMemo(() => Array.from({ length: isActive ? 7 : 2 }, (_, i) => ({ id: i, x: 30 + Math.random() * (width - 60), delay: i * 700 + Math.random() * 400, size: 3 + Math.random() * 4 })), [isActive]);
  const lightRays = useMemo(() => Array.from({ length: 5 }, (_, i) => ({ id: i, x: 40 + i * (width / 5) + Math.random() * 20, delay: i * 500 })), []);
  const seaweeds = useMemo(() => Array.from({ length: 5 }, (_, i) => ({ id: i, x: 15 + i * (width / 4) + Math.random() * 15, delay: i * 400 })), []);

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
      <View style={styles.floor}>
        {Array.from({ length: 10 }).map((_, i) => (
          <View key={i} style={{ position: 'absolute', bottom: 4, left: i * (width / 8) + Math.random() * 12, width: 6 + Math.random() * 10, height: 3 + Math.random() * 5, backgroundColor: i % 2 ? '#1A3832' : '#152825', borderRadius: 3 }} />
        ))}
      </View>

      {/* 虾 */}
      {shrimpPositions.map((pos, idx) => <RealShrimp key={idx} id={idx} type={pos.type} size={pos.size} startX={pos.x} startY={pos.y} delay={idx * 150 + Math.random() * 100} isActive={isActive} />)}

      {/* 气泡 */}
      {bubbles.map((b) => <Bubble key={b.id} x={b.x} delay={b.delay} size={b.size} />)}

      {/* 空状态 */}
      {totalStaked <= 0 && <View style={styles.empty}><View style={styles.emptyShrimp} /></View>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { width: '100%', height: POND_HEIGHT, overflow: 'hidden', backgroundColor: 'transparent' },
  waterBg: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 },
  waterLayer: { position: 'absolute', left: 0, right: 0 },
  floor: { position: 'absolute', bottom: 0, left: 0, right: 0, height: 18, backgroundColor: '#081210' },
  empty: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, justifyContent: 'center', alignItems: 'center' },
  emptyShrimp: { width: 55, height: 18, backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: 9 },

  // 虾
  shrimp: { position: 'absolute' },
  
  // 尾扇
  tailFan: { position: 'absolute', flexDirection: 'row' },
  tailSeg: { position: 'absolute', borderRadius: 4, justifyContent: 'center' },
  tailHighlight: { position: 'absolute', top: 2, left: 3, width: 10, height: 4, borderRadius: 2, opacity: 0.4 },
  fanOuter: { position: 'absolute', left: 25, width: 12, height: 22, borderRadius: 6 },
  fanCenter: { position: 'absolute', left: 28, width: 10, height: 18, borderRadius: 5 },
  
  // 腹部
  abdomen: { position: 'absolute', flexDirection: 'row' },
  abSeg: { position: 'absolute', justifyContent: 'center' },
  abLine: { position: 'absolute', bottom: '30%', left: 3, width: '60%', height: 1, borderRadius: 0.5, opacity: 0.25 },
  
  // 头胸甲
  thorax: { position: 'absolute' },
  shellLine: { position: 'absolute', left: 6, right: 6, height: 1, borderRadius: 0.5, opacity: 0.3 },
  bodySpot: { position: 'absolute', width: 4, height: 4, borderRadius: 2 },
  thoraxHighlight: { position: 'absolute', top: 5, left: 8, width: 12, height: 6, borderRadius: 3, opacity: 0.25 },
  
  // 头部
  head: { position: 'absolute' },
  rostrum: { position: 'absolute', top: '25%', borderRadius: 1 },
  eye: { position: 'absolute', justifyContent: 'center', alignItems: 'center' },
  eyeShine: { position: 'absolute', top: 1, left: 1, backgroundColor: 'rgba(255,255,255,0.65)', borderRadius: 999 },
  antenna: { position: 'absolute', top: -12, borderRadius: 1, transform: [{ rotate: '-20deg' }] },
  antennaShort: { position: 'absolute', top: -5, borderRadius: 1, transform: [{ rotate: '-35deg' }] },
  
  // 腹部浅色
  underbelly: { position: 'absolute', borderRadius: 6, opacity: 0.7 },
  
  // 步足
  legs: { position: 'absolute', flexDirection: 'row' },
  leg: { position: 'absolute', bottom: 0, borderRadius: 1 },
  legSegment: { position: 'absolute', bottom: -5, left: 0, width: 1.5, height: 8, borderRadius: 1, transform: [{ rotate: '25deg' }] },
  
  // 游泳足
  swimmerets: { position: 'absolute', flexDirection: 'row' },
  swimmeret: { position: 'absolute', borderRadius: 3, opacity: 0.6 },
});
