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
  const swimWave = useRef(new Animated.Value(0)).current;
  const tailWave = useRef(new Animated.Value(0)).current;
  const clawMove = useRef(new Animated.Value(0)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  const scaleX = useRef(new Animated.Value(1)).current;
  
  const direction = useRef(Math.random() > 0.5 ? 1 : -1).current;
  const speed = useRef(6000 + Math.random() * 5000).current;
  const swimDist = useRef(40 + Math.random() * 50).current;
  const verticalDist = useRef(12 + Math.random() * 15).current;

  useEffect(() => {
    if (!isActive) return;

    Animated.sequence([
      Animated.delay(delay),
      Animated.timing(opacity, { toValue: 1, duration: 600, useNativeDriver: true }),
    ]).start();

    // 游动路径
    Animated.loop(
      Animated.sequence([
        Animated.timing(translateX, { toValue: swimDist * direction, duration: speed, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(translateX, { toValue: -swimDist * direction, duration: speed, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ])
    ).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(translateY, { toValue: -verticalDist, duration: 3500 + Math.random() * 1500, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(translateY, { toValue: verticalDist, duration: 3500 + Math.random() * 1500, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ])
    ).start();

    // 游泳波动
    Animated.loop(
      Animated.sequence([
        Animated.timing(swimWave, { toValue: 1, duration: 400, useNativeDriver: true }),
        Animated.timing(swimWave, { toValue: -1, duration: 400, useNativeDriver: true }),
      ])
    ).start();

    // 尾部摆动
    Animated.loop(
      Animated.sequence([
        Animated.timing(tailWave, { toValue: 1, duration: 300, useNativeDriver: true }),
        Animated.timing(tailWave, { toValue: -1, duration: 300, useNativeDriver: true }),
      ])
    ).start();

    // 钳子微动
    Animated.loop(
      Animated.sequence([
        Animated.timing(clawMove, { toValue: 1, duration: 600, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(clawMove, { toValue: -1, duration: 600, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ])
    ).start();

    scaleX.setValue(direction === 1 ? 1 : -1);
  }, [isActive]);

  const tailRotate = tailWave.interpolate({ inputRange: [-1, 0, 1], outputRange: ['-18deg', '0deg', '18deg'] });
  const clawRotate = clawMove.interpolate({ inputRange: [-1, 0, 1], outputRange: ['-8deg', '0deg', '8deg'] });
  const bodyTilt = swimWave.interpolate({ inputRange: [-1, 0, 1], outputRange: ['3deg', '0deg', '-3deg'] });

  // 真实龙虾颜色
  const getColors = () => {
    switch (type) {
      case 'golden':
        return {
          carapace: '#D4894A',      // 甲壳主色
          carapaceDark: '#A85D28',  // 甲壳深色
          carapaceLight: '#E8A860', // 甲壳高光
          underside: '#E8C8A0',     // 腹部浅色
          claw: '#C87830',          // 钳子
          clawDark: '#8B4513',      // 钳子深
          joint: '#6B3A1A',         // 关节
          eye: '#1A0A00',           // 眼睛
          antenna: '#8B5A2B',       // 触须
          spot: '#B8680A',          // 斑点
        };
      case 'rainbow':
        return {
          carapace: '#C85070',
          carapaceDark: '#983050',
          carapaceLight: '#E07090',
          underside: '#F0B0C0',
          claw: '#B04060',
          clawDark: '#802040',
          joint: '#601030',
          eye: '#1A0A00',
          antenna: '#A05060',
          spot: '#982040',
        };
      default:
        return {
          carapace: '#B8682A',      // 真实龙虾橙褐色
          carapaceDark: '#8B4010',  // 深色
          carapaceLight: '#D08840', // 高光
          underside: '#E8C8A0',     // 腹部
          claw: '#A85820',          // 钳子
          clawDark: '#703010',      // 钳子深
          joint: '#5A2808',         // 关节
          eye: '#0A0500',           // 眼睛
          antenna: '#7A4820',       // 触须
          spot: '#904010',          // 斑点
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
        width: s * 3.5,
        height: s * 1.3,
        opacity,
        transform: [{ translateX }, { translateY }, { scaleX }, { rotate: bodyTilt }],
      }
    ]}>
      {/* 尾部 - 多节 */}
      <Animated.View style={[styles.tailGroup, { left: s * 2.2, top: s * 0.35, transform: [{ rotate: tailRotate }] }]}>
        {[0, 1, 2, 3].map((i) => (
          <View key={i} style={[
            styles.tailSegment,
            {
              left: i * s * 0.22,
              width: s * 0.35 - i * 0.03,
              height: s * 0.45 - i * 0.04,
              backgroundColor: c.carapace,
              borderTopLeftRadius: s * 0.1,
              borderBottomLeftRadius: s * 0.1,
            }
          ]}>
            {/* 节段纹理 */}
            <View style={[styles.tailRidge, { backgroundColor: c.carapaceDark, width: s * 0.3 - i * 0.02 }]} />
            <View style={[styles.tailHighlight, { backgroundColor: c.carapaceLight }]} />
          </View>
        ))}
        {/* 尾扇 */}
        <View style={[styles.tailFan, { left: s * 0.9 }]}>
          <View style={[styles.fanLobe, { backgroundColor: c.carapaceDark, transform: [{ rotate: '-25deg' }] }]} />
          <View style={[styles.fanLobe, { backgroundColor: c.carapaceDark }]} />
          <View style={[styles.fanLobe, { backgroundColor: c.carapaceDark, transform: [{ rotate: '25deg' }] }]} />
        </View>
      </Animated.View>

      {/* 腹部 */}
      <View style={[styles.abdomen, { left: s * 1.0, top: s * 0.25, width: s * 1.2, height: s * 0.7 }]}>
        {[0, 1, 2].map((i) => (
          <View key={i} style={[
            styles.abSegment,
            {
              left: i * s * 0.35,
              width: s * 0.4,
              height: s * 0.55,
              backgroundColor: c.underside,
              borderRadius: s * 0.1,
            }
          ]}>
            <View style={[styles.abRidge, { backgroundColor: c.carapaceDark }]} />
          </View>
        ))}
      </View>

      {/* 头胸甲（主身体） */}
      <View style={[styles.carapace, { width: s * 1.4, height: s * 0.9, backgroundColor: c.carapace, borderRadius: s * 0.3 }]}>
        {/* 甲壳纹理 */}
        <View style={[styles.carapaceRidge1, { backgroundColor: c.carapaceDark }]} />
        <View style={[styles.carapaceRidge2, { backgroundColor: c.carapaceDark }]} />
        <View style={[styles.carapaceRidge3, { backgroundColor: c.carapaceDark }]} />
        {/* 斑点 */}
        <View style={[styles.carapaceSpot, { backgroundColor: c.spot, left: s * 0.25, top: s * 0.2 }]} />
        <View style={[styles.carapaceSpot, { backgroundColor: c.spot, left: s * 0.55, top: s * 0.35, width: s * 0.04, height: s * 0.04 }]} />
        <View style={[styles.carapaceSpot, { backgroundColor: c.spot, left: s * 0.4, top: s * 0.55, width: s * 0.035, height: s * 0.035 }]} />
        {/* 高光 */}
        <View style={[styles.carapaceHighlight, { backgroundColor: c.carapaceLight }]} />
      </View>

      {/* 头部 */}
      <View style={[styles.head, { left: -s * 0.15, top: s * 0.1, width: s * 0.7, height: s * 0.6, backgroundColor: c.carapace, borderRadius: s * 0.2 }]}>
        {/* 额剑 */}
        <View style={[styles.rostrum, { backgroundColor: c.carapaceDark, left: -s * 0.12 }]} />
        <View style={[styles.rostrum2, { backgroundColor: c.carapaceDark, left: -s * 0.08 }]} />
        
        {/* 眼睛 */}
        <View style={[styles.eyeStalk, { left: s * 0.1, top: -s * 0.05, backgroundColor: c.carapaceLight }]}>
          <View style={[styles.eyeBall, { backgroundColor: c.eye }]}>
            <View style={styles.eyeShine} />
          </View>
        </View>
        <View style={[styles.eyeStalk, { right: s * 0.1, top: -s * 0.05, backgroundColor: c.carapaceLight }]}>
          <View style={[styles.eyeBall, { backgroundColor: c.eye }]}>
            <View style={styles.eyeShine} />
          </View>
        </View>

        {/* 触须 */}
        <View style={[styles.antennaBase, { left: s * 0.15, backgroundColor: c.antenna }]} />
        <View style={[styles.antennaBase, { right: s * 0.15, backgroundColor: c.antenna }]} />
        <View style={[styles.antenna, { left: s * 0.1, backgroundColor: c.antenna }]} />
        <View style={[styles.antenna, { right: s * 0.1, backgroundColor: c.antenna }]} />
      </View>

      {/* 左钳子 */}
      <Animated.View style={[styles.clawGroup, { left: -s * 0.3, top: s * 0.15, transform: [{ rotate: clawRotate }] }]}>
        {/* 钳臂 */}
        <View style={[styles.clawArm, { backgroundColor: c.claw, width: s * 0.35, height: s * 0.18 }]}>
          <View style={[styles.clawJoint, { backgroundColor: c.joint }]} />
        </View>
        <View style={[styles.clawArm2, { backgroundColor: c.claw, width: s * 0.28, height: s * 0.14 }]}>
          <View style={[styles.clawJoint, { backgroundColor: c.joint }]} />
        </View>
        {/* 钳子主体 */}
        <View style={[styles.clawMain, { backgroundColor: c.claw, width: s * 0.5, height: s * 0.4 }]}>
          {/* 钳齿 */}
          <View style={[styles.clawTooth, { backgroundColor: c.clawDark }]} />
          <View style={[styles.clawTooth, { backgroundColor: c.clawDark, top: s * 0.08 }]} />
          <View style={[styles.clawTooth, { backgroundColor: c.clawDark, top: s * 0.16 }]} />
          {/* 纹理 */}
          <View style={[styles.clawBump, { backgroundColor: c.spot, top: s * 0.06, left: s * 0.08 }]} />
          <View style={[styles.clawBump, { backgroundColor: c.spot, top: s * 0.15, left: s * 0.18 }]} />
          <View style={[styles.clawBump, { backgroundColor: c.spot, top: s * 0.24, left: s * 0.12 }]} />
          {/* 高光 */}
          <View style={[styles.clawHighlight, { backgroundColor: c.carapaceLight }]} />
        </View>
        {/* 钳子下半部 */}
        <View style={[styles.clawLower, { backgroundColor: c.clawDark, width: s * 0.45, height: s * 0.3 }]}>
          <View style={[styles.clawToothLower, { backgroundColor: c.joint }]} />
        </View>
      </Animated.View>

      {/* 右钳子（较小） */}
      <Animated.View style={[styles.clawGroup, { right: -s * 0.2, top: s * 0.25, transform: [{ rotate: `-${clawRotate}` }] }]}>
        <View style={[styles.clawArm, { backgroundColor: c.claw, width: s * 0.3, height: s * 0.15 }]}>
          <View style={[styles.clawJoint, { backgroundColor: c.joint }]} />
        </View>
        <View style={[styles.clawArm2, { backgroundColor: c.claw, width: s * 0.22, height: s * 0.12 }]}>
          <View style={[styles.clawJoint, { backgroundColor: c.joint }]} />
        </View>
        <View style={[styles.clawMain, { backgroundColor: c.claw, width: s * 0.4, height: s * 0.32 }]}>
          <View style={[styles.clawTooth, { backgroundColor: c.clawDark }]} />
          <View style={[styles.clawTooth, { backgroundColor: c.clawDark, top: s * 0.06 }]} />
          <View style={[styles.clawBump, { backgroundColor: c.spot, top: s * 0.05, left: s * 0.06 }]} />
          <View style={[styles.clawBump, { backgroundColor: c.spot, top: s * 0.12, left: s * 0.14 }]} />
          <View style={[styles.clawHighlight, { backgroundColor: c.carapaceLight, width: s * 0.1 }]} />
        </View>
        <View style={[styles.clawLower, { backgroundColor: c.clawDark, width: s * 0.36, height: s * 0.25 }]}>
          <View style={[styles.clawToothLower, { backgroundColor: c.joint }]} />
        </View>
      </Animated.View>

      {/* 步足 */}
      {[0, 1, 2, 3].map((i) => (
        <View key={i} style={[
          styles.walkingLeg,
          {
            left: s * (0.1 + i * 0.25),
            backgroundColor: c.carapace,
          }
        ]}>
          <View style={[styles.legSegment, { backgroundColor: c.joint }]} />
          <View style={[styles.legClaw, { backgroundColor: c.carapaceDark }]} />
        </View>
      ))}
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
    const duration = 7000 + Math.random() * 5000;
    Animated.loop(
      Animated.sequence([
        Animated.delay(delay),
        Animated.parallel([
          Animated.timing(translateY, { toValue: -POND_HEIGHT - 100, duration, useNativeDriver: true }),
          Animated.timing(opacity, { toValue: 0.4, duration: 600, useNativeDriver: true }),
          Animated.timing(scale, { toValue: 1, duration: 1000, useNativeDriver: true }),
          Animated.loop(Animated.sequence([
            Animated.timing(translateX, { toValue: 6, duration: 1500, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
            Animated.timing(translateX, { toValue: -6, duration: 1500, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
          ])),
        ]),
        Animated.timing(opacity, { toValue: 0, duration: 600, useNativeDriver: true }),
      ])
    ).start();
  }, []);

  return (
    <Animated.View style={{
      position: 'absolute', left: x, bottom: 25,
      width: size, height: size, borderRadius: size / 2,
      backgroundColor: 'rgba(200, 220, 255, 0.15)',
      borderWidth: 1, borderColor: 'rgba(200, 220, 255, 0.25)',
      opacity, transform: [{ translateY }, { translateX }, { scale }],
    }}>
      <View style={{ position: 'absolute', top: 2, left: 2, width: size * 0.25, height: size * 0.2, backgroundColor: 'rgba(255,255,255,0.4)', borderRadius: 3 }} />
    </Animated.View>
  );
};

// 水面光线
const LightRay = ({ x, delay }: { x: number; delay: number }) => {
  const opacity = useRef(new Animated.Value(0.08)).current;
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.delay(delay),
        Animated.timing(opacity, { toValue: 0.2, duration: 3000, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 0.08, duration: 3000, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ])
    ).start();
  }, []);
  return <Animated.View style={{ position: 'absolute', top: 0, left: x, width: 2, height: 120, backgroundColor: 'rgba(180, 220, 255, 0.1)', transform: [{ rotate: '12deg' }], opacity }} />;
};

// 水草
const Seaweed = ({ x, delay }: { x: number; delay: number }) => {
  const sway = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.delay(delay),
        Animated.timing(sway, { toValue: 1, duration: 4000, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(sway, { toValue: -1, duration: 4000, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ])
    ).start();
  }, []);
  const rotate = sway.interpolate({ inputRange: [-1, 0, 1], outputRange: ['-5deg', '0deg', '5deg'] });
  return (
    <Animated.View style={{ position: 'absolute', bottom: 15, left: x, width: 5, height: 35, backgroundColor: '#1A4A3A', borderRadius: 3, transform: [{ rotate }] }}>
      <View style={{ position: 'absolute', bottom: 0, width: 5, height: 30, backgroundColor: '#1F5A45', borderRadius: 3, opacity: 0.8 }} />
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
    const margin = 55;
    for (let i = 0; i < types.normal; i++) positions.push({ x: margin + Math.random() * (width - margin * 2), y: 55 + Math.random() * (POND_HEIGHT - 120), type: 'normal', size: 65 + Math.random() * 10 });
    for (let i = 0; i < types.golden; i++) positions.push({ x: margin + Math.random() * (width - margin * 2), y: 45 + Math.random() * (POND_HEIGHT - 100), type: 'golden', size: 70 + Math.random() * 8 });
    for (let i = 0; i < types.rainbow; i++) positions.push({ x: margin + Math.random() * (width - margin * 2), y: 35 + Math.random() * (POND_HEIGHT - 80), type: 'rainbow', size: 75 + Math.random() * 8 });
    return positions;
  }, [lobsterConfig]);

  const bubbles = useMemo(() => Array.from({ length: isActive ? 6 : 2 }, (_, i) => ({ id: i, x: 35 + Math.random() * (width - 70), delay: i * 800 + Math.random() * 500, size: 3 + Math.random() * 4 })), [isActive]);
  const lightRays = useMemo(() => Array.from({ length: 5 }, (_, i) => ({ id: i, x: 50 + i * (width / 5) + Math.random() * 25, delay: i * 400 })), []);
  const seaweeds = useMemo(() => Array.from({ length: 5 }, (_, i) => ({ id: i, x: 20 + i * (width / 4) + Math.random() * 20, delay: i * 350 })), []);

  return (
    <View style={styles.container}>
      {/* 水体背景 - 深海效果 */}
      <View style={styles.waterBg}>
        <View style={[styles.waterLayer, { bottom: 0, height: '70%', backgroundColor: '#061520' }]} />
        <View style={[styles.waterLayer, { top: '15%', height: '55%', backgroundColor: '#0A2535' }]} />
        <View style={[styles.waterLayer, { top: 0, height: '40%', backgroundColor: '#0D3545' }]} />
        <View style={[styles.waterLayer, { top: 0, height: '20%', backgroundColor: '#104555' }]} />
      </View>

      {/* 光线 */}
      {lightRays.map((ray) => <LightRay key={ray.id} x={ray.x} delay={ray.delay} />)}

      {/* 水草 */}
      {seaweeds.map((sw) => <Seaweed key={sw.id} x={sw.x} delay={sw.delay} />)}

      {/* 池底 */}
      <View style={styles.floor}>
        {Array.from({ length: 10 }).map((_, i) => (
          <View key={i} style={{ position: 'absolute', bottom: 5, left: i * (width / 8) + Math.random() * 15, width: 8 + Math.random() * 12, height: 4 + Math.random() * 6, backgroundColor: i % 2 ? '#1A3A35' : '#152A28', borderRadius: 4 }} />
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
  floor: { position: 'absolute', bottom: 0, left: 0, right: 0, height: 22, backgroundColor: '#081510' },
  empty: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, justifyContent: 'center', alignItems: 'center' },
  emptyLobster: { width: 60, height: 25, backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: 12 },

  // 龙虾
  lobster: { position: 'absolute' },
  
  // 尾部
  tailGroup: { position: 'absolute', flexDirection: 'row' },
  tailSegment: { position: 'absolute', justifyContent: 'center' },
  tailRidge: { position: 'absolute', top: '25%', left: 3, height: 2, borderRadius: 1, opacity: 0.4 },
  tailHighlight: { position: 'absolute', top: 3, left: 4, width: 8, height: 4, borderRadius: 2, opacity: 0.3 },
  tailFan: { position: 'absolute', flexDirection: 'row' },
  fanLobe: { width: 12, height: 20, borderRadius: 6, marginHorizontal: 1 },
  
  // 腹部
  abdomen: { position: 'absolute', flexDirection: 'row' },
  abSegment: { position: 'absolute', justifyContent: 'center' },
  abRidge: { position: 'absolute', top: '35%', left: 3, width: '70%', height: 1.5, borderRadius: 1, opacity: 0.3 },
  
  // 头胸甲
  carapace: { position: 'absolute', left: 0, top: 0 },
  carapaceRidge1: { position: 'absolute', top: '20%', left: 8, right: 8, height: 1.5, borderRadius: 1, opacity: 0.35 },
  carapaceRidge2: { position: 'absolute', top: '40%', left: 6, right: 10, height: 1.5, borderRadius: 1, opacity: 0.35 },
  carapaceRidge3: { position: 'absolute', top: '60%', left: 4, right: 12, height: 1.5, borderRadius: 1, opacity: 0.35 },
  carapaceSpot: { position: 'absolute', width: 5, height: 5, borderRadius: 3 },
  carapaceHighlight: { position: 'absolute', top: 6, left: 10, width: 16, height: 8, borderRadius: 4, opacity: 0.25 },
  
  // 头部
  head: { position: 'absolute' },
  rostrum: { position: 'absolute', top: '30%', width: 3, height: 12, borderRadius: 2 },
  rostrum2: { position: 'absolute', top: '40%', width: 2.5, height: 10, borderRadius: 2 },
  eyeStalk: { position: 'absolute', width: 6, height: 10, borderRadius: 3 },
  eyeBall: { position: 'absolute', top: 2, left: 1, width: 5, height: 5, borderRadius: 2.5 },
  eyeShine: { position: 'absolute', top: 0.5, left: 0.5, width: 1.5, height: 1.5, backgroundColor: 'rgba(255,255,255,0.7)', borderRadius: 1 },
  antennaBase: { position: 'absolute', top: 5, width: 3, height: 6, borderRadius: 2 },
  antenna: { position: 'absolute', top: -8, width: 1.5, height: 28, borderRadius: 1, transform: [{ rotate: '-25deg' }] },
  
  // 钳子
  clawGroup: { position: 'absolute' },
  clawArm: { borderRadius: 5, position: 'relative' },
  clawArm2: { borderRadius: 4, marginTop: -2, marginLeft: 4, position: 'relative' },
  clawJoint: { position: 'absolute', right: 3, top: '25%', width: 4, height: 4, borderRadius: 2, opacity: 0.4 },
  clawMain: { position: 'absolute', top: -6, left: 14, borderRadius: 8, overflow: 'hidden' },
  clawTooth: { position: 'absolute', right: 4, width: 4, height: 5, borderRadius: 2 },
  clawBump: { position: 'absolute', width: 4, height: 4, borderRadius: 2 },
  clawHighlight: { position: 'absolute', top: 4, left: 5, width: 12, height: 6, borderRadius: 3, opacity: 0.2 },
  clawLower: { position: 'absolute', top: 5, left: 16, borderRadius: 6 },
  clawToothLower: { position: 'absolute', left: 4, top: 4, width: 3, height: 4, borderRadius: 2 },
  
  // 步足
  walkingLeg: { position: 'absolute', bottom: -8, width: 2, height: 14, borderRadius: 1 },
  legSegment: { position: 'absolute', bottom: 0, left: 0, width: 1.5, height: 8, borderRadius: 1, transform: [{ rotate: '30deg' }] },
  legClaw: { position: 'absolute', bottom: -2, left: 0, width: 1.5, height: 4, borderRadius: 1 },
});
