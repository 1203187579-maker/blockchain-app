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
  const antennaWave = useRef(new Animated.Value(0)).current;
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

    // 游动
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

    // 尾部卷曲
    Animated.loop(
      Animated.sequence([
        Animated.timing(tailWave, { toValue: 1, duration: 800, useNativeDriver: true }),
        Animated.timing(tailWave, { toValue: -1, duration: 800, useNativeDriver: true }),
      ])
    ).start();

    // 钳子开合
    Animated.loop(
      Animated.sequence([
        Animated.timing(clawMove, { toValue: 1, duration: 600, useNativeDriver: true }),
        Animated.timing(clawMove, { toValue: -1, duration: 600, useNativeDriver: true }),
      ])
    ).start();

    // 触须摆动
    Animated.loop(
      Animated.sequence([
        Animated.timing(antennaWave, { toValue: 1, duration: 400, useNativeDriver: true }),
        Animated.timing(antennaWave, { toValue: -1, duration: 400, useNativeDriver: true }),
      ])
    ).start();

    scaleX.setValue(direction === 1 ? 1 : -1);
  }, [isActive]);

  const tailRotate = tailWave.interpolate({ inputRange: [-1, 0, 1], outputRange: ['-12deg', '0deg', '12deg'] });
  const clawAngle = clawMove.interpolate({ inputRange: [-1, 0, 1], outputRange: ['-8deg', '0deg', '8deg'] });
  const antennaAngle = antennaWave.interpolate({ inputRange: [-1, 0, 1], outputRange: ['8deg', '0deg', '-8deg'] });

  // 龙虾颜色
  const getColors = () => {
    switch (type) {
      case 'golden':
        return {
          body: '#C87830',
          bodyLight: '#E8A050',
          bodyDark: '#8B4513',
          shell: '#B86520',
          claw: '#D48840',
          clawDark: '#9B5520',
          under: '#F0D0A0',
          eye: '#0A0A0A',
          spine: '#6B3510',
          spot: '#A04810',
        };
      case 'rainbow':
        return {
          body: '#B04050',
          bodyLight: '#D06070',
          bodyDark: '#802030',
          shell: '#A03040',
          claw: '#C05060',
          clawDark: '#802030',
          under: '#F0C0C8',
          eye: '#0A0A0A',
          spine: '#601020',
          spot: '#902030',
        };
      default:
        return {
          body: '#B85030',      // 龙虾红棕色
          bodyLight: '#D87850', // 浅色
          bodyDark: '#8B3018',  // 深色
          shell: '#A04020',     // 甲壳
          claw: '#C06030',      // 钳子
          clawDark: '#803018',  // 钳子暗部
          under: '#F0D8C0',     // 腹部
          eye: '#0A0A0A',       // 眼睛
          spine: '#702810',     // 刺
          spot: '#903018',      // 斑点
        };
    }
  };

  const c = getColors();
  const s = size; // 小一点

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
      {/* ========== 尾扇 ========== */}
      <Animated.View style={[
        styles.tailSection,
        { 
          left: s * 2.4, 
          top: s * 0.35,
          transform: [{ rotate: tailRotate }]
        }
      ]}>
        {/* 尾节 */}
        <View style={[styles.tailSegment, { width: s * 0.22, height: s * 0.25, backgroundColor: c.body }]}>
          <View style={[styles.tailHighlight, { backgroundColor: c.bodyLight, width: s * 0.08 }]} />
        </View>
        <View style={[styles.tailSegment, { left: s * 0.12, width: s * 0.2, height: s * 0.22, backgroundColor: c.bodyDark }]}>
          <View style={[styles.tailHighlight, { backgroundColor: c.bodyLight, width: s * 0.06 }]} />
        </View>
        
        {/* 扇叶 */}
        <View style={[styles.tailFan, { 
          left: s * 0.22, 
          width: s * 0.12, 
          height: s * 0.35, 
          backgroundColor: c.bodyDark,
          transform: [{ rotate: '-25deg' }]
        }]} />
        <View style={[styles.tailFanCenter, { 
          left: s * 0.24, 
          width: s * 0.1, 
          height: s * 0.28, 
          backgroundColor: c.body 
        }]} />
        <View style={[styles.tailFan, { 
          left: s * 0.22, 
          top: s * 0.1,
          width: s * 0.12, 
          height: s * 0.35, 
          backgroundColor: c.bodyDark,
          transform: [{ rotate: '25deg' }]
        }]} />
      </Animated.View>

      {/* ========== 腹部（多节） ========== */}
      <View style={[styles.abdomen, { left: s * 0.8, top: s * 0.38, width: s * 1.7 }]}>
        {[0, 1, 2, 3, 4].map((i) => (
          <View key={i} style={[
            styles.abSegment,
            {
              left: i * s * 0.32,
              width: s * 0.35,
              height: s * 0.32,
              backgroundColor: i % 2 === 0 ? c.body : c.bodyLight,
            }
          ]}>
            {/* 节段线 */}
            <View style={[styles.segmentLine, { backgroundColor: c.bodyDark }]} />
            {/* 侧刺 */}
            <View style={[styles.sideSpine, { backgroundColor: c.spine }]} />
            <View style={[styles.sideSpine, { left: 'auto', right: -1, backgroundColor: c.spine }]} />
          </View>
        ))}
      </View>

      {/* ========== 头胸部 ========== */}
      <View style={[
        styles.thorax, 
        { 
          left: 0, 
          top: s * 0.08, 
          width: s * 0.9, 
          height: s * 0.65,
          backgroundColor: c.shell,
          borderRadius: s * 0.12,
        }
      ]}>
        {/* 甲壳纹理 */}
        <View style={[styles.shellRidge, { backgroundColor: c.bodyDark, top: s * 0.15 }]} />
        <View style={[styles.shellRidge, { backgroundColor: c.bodyDark, top: s * 0.35 }]} />
        {/* 斑点 */}
        <View style={[styles.bodySpot, { backgroundColor: c.spot, left: s * 0.12, top: s * 0.2 }]} />
        <View style={[styles.bodySpot, { backgroundColor: c.spot, left: s * 0.4, top: s * 0.3, width: s * 0.025, height: s * 0.025 }]} />
        {/* 高光 */}
        <View style={[styles.thoraxHighlight, { backgroundColor: c.bodyLight }]} />
      </View>

      {/* ========== 头部 ========== */}
      <View style={[
        styles.head, 
        { 
          left: -s * 0.08, 
          top: s * 0.2, 
          width: s * 0.35, 
          height: s * 0.4,
          backgroundColor: c.shell,
          borderRadius: s * 0.1,
        }
      ]}>
        {/* 额剑 */}
        <View style={[styles.rostrum, { backgroundColor: c.bodyDark, left: -s * 0.06, width: s * 0.018, height: s * 0.18 }]} />
        
        {/* 眼睛 */}
        <View style={[styles.eyeStalk, { left: s * 0.02, top: -s * 0.06, backgroundColor: c.body }]}>
          <View style={[styles.eye, { backgroundColor: c.eye }]}>
            <View style={styles.eyeShine} />
          </View>
        </View>
        <View style={[styles.eyeStalk, { right: s * 0.02, top: -s * 0.06, backgroundColor: c.body }]}>
          <View style={[styles.eye, { backgroundColor: c.eye }]}>
            <View style={styles.eyeShine} />
          </View>
        </View>
        
        {/* 长触须 */}
        <Animated.View style={[
          styles.antenna, 
          { 
            left: s * 0.06, 
            backgroundColor: c.bodyDark, 
            width: s * 0.012, 
            height: s * 0.55,
            transform: [{ rotate: antennaAngle }]
          }
        ]]} />
        <Animated.View style={[
          styles.antenna, 
          { 
            right: s * 0.06, 
            backgroundColor: c.bodyDark, 
            width: s * 0.012, 
            height: s * 0.55,
            transform: [{ rotate: `-${antennaAngle}` }]
          }
        ]]} />
        {/* 短触须 */}
        <View style={[styles.antennaShort, { left: s * 0.1, backgroundColor: c.body, width: s * 0.01, height: s * 0.2 }]} />
        <View style={[styles.antennaShort, { right: s * 0.1, backgroundColor: c.body, width: s * 0.01, height: s * 0.2 }]} />
      </View>

      {/* ========== 大钳子（左） ========== */}
      <Animated.View style={[
        styles.clawSection,
        {
          left: -s * 0.18,
          top: s * 0.75,
          transform: [{ rotate: clawAngle }]
        }
      ]}>
        {/* 钳柄 */}
        <View style={[styles.clawArm, { width: s * 0.18, height: s * 0.12, backgroundColor: c.claw }]}>
          <View style={[styles.clawArmHighlight, { backgroundColor: c.bodyLight }]} />
        </View>
        {/* 钳腕 */}
        <View style={[styles.clawWrist, { left: s * 0.14, width: s * 0.12, height: s * 0.14, backgroundColor: c.claw }]} />
        {/* 钳掌 */}
        <View style={[styles.clawPalm, { left: s * 0.24, width: s * 0.22, height: s * 0.28, backgroundColor: c.claw, borderRadius: s * 0.06 }]}>
          {/* 钳指（上） */}
          <Animated.View style={[
            styles.clawFinger,
            {
              top: -s * 0.02,
              width: s * 0.25,
              height: s * 0.1,
              backgroundColor: c.clawDark,
              borderRadius: s * 0.03,
              transform: [{ rotate: clawAngle }]
            }
          ]}>
            <View style={[styles.clawTooth, { backgroundColor: c.bodyLight }]} />
            <View style={[styles.clawTooth, { left: s * 0.08, backgroundColor: c.bodyLight }]} />
          </Animated.View>
          {/* 钳指（下） */}
          <Animated.View style={[
            styles.clawFinger,
            {
              bottom: -s * 0.02,
              width: s * 0.22,
              height: s * 0.08,
              backgroundColor: c.clawDark,
              borderRadius: s * 0.03,
              transform: [{ rotate: `-${clawAngle}` }]
            }
          ]}>
            <View style={[styles.clawTooth, { backgroundColor: c.bodyLight }]} />
          </Animated.View>
          {/* 高光 */}
          <View style={[styles.clawHighlight, { backgroundColor: c.bodyLight }]} />
        </View>
      </Animated.View>

      {/* ========== 小钳子（右） ========== */}
      <Animated.View style={[
        styles.clawSection,
        {
          left: -s * 0.15,
          top: s * 0.08,
          transform: [{ rotate: `-${clawAngle}` }]
        }
      ]}>
        <View style={[styles.clawArm, { width: s * 0.14, height: s * 0.09, backgroundColor: c.claw }]}>
          <View style={[styles.clawArmHighlight, { backgroundColor: c.bodyLight, width: s * 0.04 }]} />
        </View>
        <View style={[styles.clawWrist, { left: s * 0.1, width: s * 0.09, height: s * 0.1, backgroundColor: c.claw }]} />
        <View style={[styles.clawPalmSmall, { left: s * 0.18, width: s * 0.15, height: s * 0.18, backgroundColor: c.claw, borderRadius: s * 0.04 }]}>
          <Animated.View style={[
            styles.clawFingerSmall,
            {
              top: -s * 0.015,
              width: s * 0.18,
              height: s * 0.07,
              backgroundColor: c.clawDark,
              borderRadius: s * 0.02,
              transform: [{ rotate: `-${clawAngle}` }]
            }
          ]} />
          <Animated.View style={[
            styles.clawFingerSmall,
            {
              bottom: -s * 0.015,
              width: s * 0.16,
              height: s * 0.06,
              backgroundColor: c.clawDark,
              borderRadius: s * 0.02,
              transform: [{ rotate: clawAngle }]
            }
          ]} />
        </View>
      </Animated.View>

      {/* ========== 步足 ========== */}
      <View style={[styles.legs, { left: s * 0.12, top: s * 0.75 }]}>
        {[0, 1, 2, 3].map((i) => (
          <View key={i} style={[
            styles.walkingLeg,
            {
              left: i * s * 0.18,
              backgroundColor: c.body,
              width: s * 0.015,
              height: s * 0.22,
            }
          ]}>
            <View style={[styles.legJoint, { backgroundColor: c.bodyDark }]} />
            <View style={[styles.legTip, { backgroundColor: c.spine }]} />
          </View>
        ))}
      </View>

      {/* ========== 腹部游泳足 ========== */}
      <View style={[styles.swimmerets, { left: s * 0.9, top: s * 0.68 }]}>
        {[0, 1, 2, 3].map((i) => (
          <View key={i} style={[
            styles.swimmeret,
            {
              left: i * s * 0.32,
              backgroundColor: c.under,
              width: s * 0.06,
              height: s * 0.1,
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
    const duration = 8000 + Math.random() * 5000;
    Animated.loop(
      Animated.sequence([
        Animated.delay(delay),
        Animated.parallel([
          Animated.timing(translateY, { toValue: -POND_HEIGHT - 60, duration, useNativeDriver: true }),
          Animated.timing(opacity, { toValue: 0.3, duration: 600, useNativeDriver: true }),
          Animated.timing(scale, { toValue: 1, duration: 1000, useNativeDriver: true }),
          Animated.loop(Animated.sequence([
            Animated.timing(translateX, { toValue: 4, duration: 1500, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
            Animated.timing(translateX, { toValue: -4, duration: 1500, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
          ])),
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
      opacity, transform: [{ translateY }, { translateX }, { scale }],
    }}>
      <View style={{ position: 'absolute', top: 1, left: 1, width: size * 0.22, height: size * 0.15, backgroundColor: 'rgba(255,255,255,0.3)', borderRadius: 1 }} />
    </Animated.View>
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
  return <Animated.View style={{ position: 'absolute', top: 0, left: x, width: 1, height: 80, backgroundColor: 'rgba(160, 200, 220, 0.1)', transform: [{ rotate: '8deg' }], opacity }} />;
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
    <Animated.View style={{ position: 'absolute', bottom: 10, left: x, width: 3, height: 25, backgroundColor: '#1A4538', borderRadius: 1.5, transform: [{ rotate }] }}>
      <View style={{ position: 'absolute', bottom: 0, width: 3, height: 20, backgroundColor: '#1F5040', borderRadius: 1.5, opacity: 0.7 }} />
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
      <View style={styles.floor}>
        {Array.from({ length: 8 }).map((_, i) => (
          <View key={i} style={{ position: 'absolute', bottom: 3, left: i * (width / 6) + Math.random() * 10, width: 5 + Math.random() * 8, height: 2 + Math.random() * 4, backgroundColor: i % 2 ? '#1A3832' : '#152825', borderRadius: 2 }} />
        ))}
      </View>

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

  // 龙虾主体
  lobster: { position: 'absolute' },
  
  // 尾部
  tailSection: { position: 'absolute' },
  tailSegment: { position: 'absolute', borderRadius: 3, justifyContent: 'center' },
  tailHighlight: { position: 'absolute', top: 2, left: 2, height: 3, borderRadius: 1.5, opacity: 0.35 },
  tailFan: { position: 'absolute', borderRadius: 4 },
  tailFanCenter: { position: 'absolute', borderRadius: 3 },
  
  // 腹部
  abdomen: { position: 'absolute', flexDirection: 'row' },
  abSegment: { position: 'absolute', borderRadius: 4, justifyContent: 'center', alignItems: 'center' },
  segmentLine: { position: 'absolute', bottom: '25%', left: 2, width: '55%', height: 0.8, borderRadius: 0.4, opacity: 0.2 },
  sideSpine: { position: 'absolute', width: 2, height: 2, borderRadius: 1, top: '20%', left: -1 },
  
  // 头胸部
  thorax: { position: 'absolute' },
  shellRidge: { position: 'absolute', left: 5, right: 5, height: 0.8, borderRadius: 0.4, opacity: 0.25 },
  bodySpot: { position: 'absolute', width: 3, height: 3, borderRadius: 1.5 },
  thoraxHighlight: { position: 'absolute', top: 4, left: 6, width: 10, height: 5, borderRadius: 2.5, opacity: 0.2 },
  
  // 头部
  head: { position: 'absolute' },
  rostrum: { position: 'absolute', top: '30%', borderRadius: 1 },
  eyeStalk: { position: 'absolute', width: 6, height: 6, borderRadius: 3, justifyContent: 'center', alignItems: 'center' },
  eye: { width: 4, height: 4, borderRadius: 2, justifyContent: 'center', alignItems: 'center' },
  eyeShine: { width: 1.5, height: 1.5, borderRadius: 0.75, backgroundColor: 'rgba(255,255,255,0.6)', position: 'absolute', top: 0.5, left: 0.5 },
  antenna: { position: 'absolute', top: -10, borderRadius: 0.5 },
  antennaShort: { position: 'absolute', top: -3, borderRadius: 0.5, transform: [{ rotate: '-30deg' }] },
  
  // 钳子
  clawSection: { position: 'absolute' },
  clawArm: { borderRadius: 3 },
  clawArmHighlight: { position: 'absolute', top: 1, left: 2, width: 6, height: 2, borderRadius: 1, opacity: 0.25 },
  clawWrist: { position: 'absolute', top: -2, borderRadius: 3 },
  clawPalm: { position: 'absolute', top: -6 },
  clawPalmSmall: { position: 'absolute', top: -4 },
  clawFinger: { position: 'absolute', borderRadius: 2, flexDirection: 'row', paddingLeft: 3, paddingTop: 1 },
  clawFingerSmall: { position: 'absolute', borderRadius: 1.5 },
  clawTooth: { width: 1.5, height: 1.5, borderRadius: 0.75, marginRight: 2 },
  clawHighlight: { position: 'absolute', top: 2, left: 2, width: 8, height: 3, borderRadius: 1.5, opacity: 0.2 },
  
  // 步足
  legs: { position: 'absolute', flexDirection: 'row' },
  walkingLeg: { position: 'absolute', bottom: 0, borderRadius: 1, justifyContent: 'flex-end', alignItems: 'center' },
  legJoint: { width: 2, height: 2, borderRadius: 1, position: 'absolute', top: '60%' },
  legTip: { width: 1.5, height: 3, borderRadius: 0.5, position: 'absolute', bottom: -2 },
  
  // 游泳足
  swimmerets: { position: 'absolute', flexDirection: 'row' },
  swimmeret: { position: 'absolute', borderRadius: 2, opacity: 0.55 },
});
