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

// 真实感龙虾组件 - 更精细版本
const RealLobster: React.FC<LobsterProps> = ({ type, size, startX, startY, delay, isActive }) => {
  const translateX = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(0)).current;
  const tailWave = useRef(new Animated.Value(0)).current;
  const clawLeft = useRef(new Animated.Value(0)).current;
  const clawRight = useRef(new Animated.Value(0)).current;
  const bodyWave = useRef(new Animated.Value(0)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  const scaleX = useRef(new Animated.Value(1)).current;
  const antennaeWave = useRef(new Animated.Value(0)).current;
  
  const direction = useRef(Math.random() > 0.5 ? 1 : -1).current;
  const speed = useRef(6000 + Math.random() * 4000).current;
  const swimDist = useRef(35 + Math.random() * 40).current;
  const verticalDist = useRef(10 + Math.random() * 10).current;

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

    // 尾部卷曲
    Animated.loop(
      Animated.sequence([
        Animated.timing(tailWave, { toValue: 1, duration: 1000, useNativeDriver: true }),
        Animated.timing(tailWave, { toValue: -1, duration: 1000, useNativeDriver: true }),
      ])
    ).start();

    // 钳子开合
    Animated.loop(
      Animated.sequence([
        Animated.timing(clawLeft, { toValue: 1, duration: 800, useNativeDriver: true }),
        Animated.timing(clawLeft, { toValue: -1, duration: 800, useNativeDriver: true }),
      ])
    ).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(clawRight, { toValue: -1, duration: 900, useNativeDriver: true }),
        Animated.timing(clawRight, { toValue: 1, duration: 900, useNativeDriver: true }),
      ])
    ).start();

    // 身体微动
    Animated.loop(
      Animated.sequence([
        Animated.timing(bodyWave, { toValue: 1, duration: 600, useNativeDriver: true }),
        Animated.timing(bodyWave, { toValue: -1, duration: 600, useNativeDriver: true }),
      ])
    ).start();

    // 触须摆动
    Animated.loop(
      Animated.sequence([
        Animated.timing(antennaeWave, { toValue: 1, duration: 500, useNativeDriver: true }),
        Animated.timing(antennaeWave, { toValue: -1, duration: 500, useNativeDriver: true }),
      ])
    ).start();

    scaleX.setValue(direction === 1 ? 1 : -1);
  }, [isActive]);

  const tailRotate = tailWave.interpolate({ inputRange: [-1, 0, 1], outputRange: ['-15deg', '0deg', '15deg'] });
  const clawLeftRotate = clawLeft.interpolate({ inputRange: [-1, 0, 1], outputRange: ['-12deg', '0deg', '12deg'] });
  const clawRightRotate = clawRight.interpolate({ inputRange: [-1, 0, 1], outputRange: ['-10deg', '0deg', '10deg'] });
  const bodyRotate = bodyWave.interpolate({ inputRange: [-1, 0, 1], outputRange: ['-3deg', '0deg', '3deg'] });
  const antennaeRotate = antennaeWave.interpolate({ inputRange: [-1, 0, 1], outputRange: ['-10deg', '0deg', '10deg'] });

  // 真实龙虾颜色
  const getColors = () => {
    switch (type) {
      case 'golden':
        return {
          primary: '#C45C26',      // 金橙色
          secondary: '#E8A050',    // 浅橙
          dark: '#8B3A1A',         // 深褐
          highlight: '#F5C878',    // 高光
          shell: '#B85520',        // 甲壳
          underbelly: '#F0D8B8',   // 腹部
          spot: '#6B2A10',         // 斑点
          claw: '#D07030',         // 钳子
          clawDark: '#9B4520',     // 钳子暗部
        };
      case 'rainbow':
        return {
          primary: '#A03040',      // 红褐色
          secondary: '#C05060',    // 浅红
          dark: '#601820',         // 深红
          highlight: '#E08090',    // 高光
          shell: '#902838',        // 甲壳
          underbelly: '#F0C8D0',   // 腹部
          spot: '#501018',         // 斑点
          claw: '#B04050',         // 钳子
          clawDark: '#802030',     // 钳子暗部
        };
      default:
        return {
          primary: '#B84820',      // 龙虾红
          secondary: '#D86840',    // 浅红
          dark: '#7A2810',         // 深红褐
          highlight: '#F09070',    // 高光
          shell: '#A04018',        // 甲壳
          underbelly: '#F8E0C8',   // 腹部乳白
          spot: '#5A1808',         // 斑点
          claw: '#C85828',         // 钳子
          clawDark: '#903818',     // 钳子暗部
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
        width: s * 4.5,
        height: s * 1.4,
        opacity,
        transform: [{ translateX }, { translateY }, { scaleX }, { rotate: bodyRotate }],
      }
    ]}>
      {/* ========== 尾扇（5片） ========== */}
      <Animated.View style={[
        styles.tailFan,
        { 
          left: s * 3.5, 
          top: s * 0.35,
          width: s * 0.9,
          height: s * 0.7,
          transform: [{ rotate: tailRotate }]
        }
      ]}>
        {/* 中央尾节 */}
        <View style={[styles.tailCenter, { 
          width: s * 0.2, 
          height: s * 0.35, 
          backgroundColor: c.primary,
          borderRadius: s * 0.05,
        }]} />
        {/* 上尾扇 */}
        <View style={[styles.tailUpper, { 
          top: 0,
          width: s * 0.15, 
          height: s * 0.28, 
          backgroundColor: c.dark,
          borderRadius: s * 0.04,
          transform: [{ rotate: '-30deg' }]
        }]} />
        {/* 下尾扇 */}
        <View style={[styles.tailUpper, { 
          bottom: 0,
          width: s * 0.15, 
          height: s * 0.28, 
          backgroundColor: c.dark,
          borderRadius: s * 0.04,
          transform: [{ rotate: '30deg' }]
        }]} />
        {/* 外侧扇叶 */}
        <View style={[styles.tailOuter, {
          top: -s * 0.08,
          left: s * 0.1,
          width: s * 0.18,
          height: s * 0.32,
          backgroundColor: c.secondary,
          borderRadius: s * 0.05,
          transform: [{ rotate: '-40deg' }]
        }]} />
        <View style={[styles.tailOuter, {
          bottom: -s * 0.08,
          left: s * 0.1,
          width: s * 0.18,
          height: s * 0.32,
          backgroundColor: c.secondary,
          borderRadius: s * 0.05,
          transform: [{ rotate: '40deg' }]
        }]} />
      </Animated.View>

      {/* ========== 腹部（6节） ========== */}
      <View style={[styles.abdomen, { left: s * 1.2, top: s * 0.3, width: s * 2.4 }]}>
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <View key={i} style={[
            styles.abSegment,
            {
              left: i * s * 0.38,
              width: s * 0.42,
              height: s * 0.45 + (i < 3 ? i * s * 0.02 : (5 - i) * s * 0.02),
              top: i < 3 ? s * 0.02 * i : s * 0.02 * (5 - i),
              backgroundColor: i % 2 === 0 ? c.primary : c.secondary,
              borderRadius: s * 0.06,
            }
          ]}>
            {/* 节段横纹 */}
            <View style={[styles.segmentRing, { backgroundColor: c.dark, width: s * 0.38, top: '85%' }]} />
            {/* 侧刺 */}
            <View style={[styles.sideSpike, { backgroundColor: c.dark, left: -s * 0.02, top: '30%' }]} />
            <View style={[styles.sideSpike, { backgroundColor: c.dark, right: -s * 0.02, top: '30%' }]} />
          </View>
        ))}
        {/* 腹部游泳足 */}
        {[0, 1, 2, 3, 4].map((i) => (
          <View key={`swim${i}`} style={[
            styles.swimmeret,
            {
              left: s * 0.2 + i * s * 0.38,
              top: s * 0.5,
              width: s * 0.1,
              height: s * 0.15,
              backgroundColor: c.underbelly,
              borderRadius: s * 0.03,
            }
          ]} />
        ))}
      </View>

      {/* ========== 头胸部（Cephalothorax） ========== */}
      <View style={[
        styles.thorax, 
        { 
          left: 0, 
          top: s * 0.15, 
          width: s * 1.3, 
          height: s * 0.85,
          backgroundColor: c.shell,
          borderRadius: s * 0.15,
        }
      ]}>
        {/* 甲壳中线 */}
        <View style={[styles.carapaceLine, { backgroundColor: c.dark, top: s * 0.2, width: s * 0.9 }]} />
        <View style={[styles.carapaceLine, { backgroundColor: c.dark, top: s * 0.4, width: s * 0.7 }]} />
        <View style={[styles.carapaceLine, { backgroundColor: c.dark, top: s * 0.55, width: s * 0.5 }]} />
        {/* 甲壳斑纹 */}
        <View style={[styles.shellSpot, { backgroundColor: c.spot, left: s * 0.15, top: s * 0.25, width: s * 0.06, height: s * 0.06, borderRadius: s * 0.03 }]} />
        <View style={[styles.shellSpot, { backgroundColor: c.spot, left: s * 0.5, top: s * 0.35, width: s * 0.04, height: s * 0.04, borderRadius: s * 0.02 }]} />
        <View style={[styles.shellSpot, { backgroundColor: c.spot, left: s * 0.7, top: s * 0.28, width: s * 0.05, height: s * 0.05, borderRadius: s * 0.025 }]} />
        {/* 高光 */}
        <View style={[styles.thoraxHighlight, { backgroundColor: c.highlight, top: s * 0.12, left: s * 0.15, width: s * 0.25, height: s * 0.08, borderRadius: s * 0.04 }]} />
      </View>

      {/* ========== 头部 ========== */}
      <View style={[
        styles.head, 
        { 
          left: -s * 0.1, 
          top: s * 0.25, 
          width: s * 0.5, 
          height: s * 0.55,
          backgroundColor: c.shell,
          borderRadius: s * 0.12,
        }
      ]}>
        {/* 额剑（Rostrum - 头顶尖刺） */}
        <View style={[styles.rostrum, { 
          left: -s * 0.08, 
          top: s * 0.18,
          width: s * 0.025, 
          height: s * 0.25,
          backgroundColor: c.dark,
          borderRadius: s * 0.01,
        }]} />
        <View style={[styles.rostrumTooth, { left: -s * 0.05, top: s * 0.2, width: s * 0.015, height: s * 0.04, backgroundColor: c.dark }]} />
        <View style={[styles.rostrumTooth, { left: -s * 0.05, top: s * 0.28, width: s * 0.015, height: s * 0.04, backgroundColor: c.dark }]} />
        <View style={[styles.rostrumTooth, { left: -s * 0.05, top: s * 0.36, width: s * 0.015, height: s * 0.04, backgroundColor: c.dark }]} />
        
        {/* 复眼（带眼柄） */}
        <View style={[styles.eyeStalk, { left: s * 0.05, top: -s * 0.08, width: s * 0.08, height: s * 0.1, backgroundColor: c.primary, borderRadius: s * 0.03 }]}>
          <View style={[styles.eye, { backgroundColor: '#0A0A0A', width: s * 0.07, height: s * 0.07, borderRadius: s * 0.035 }]}>
            <View style={[styles.eyeReflection, { backgroundColor: 'rgba(255,255,255,0.4)', width: s * 0.025, height: s * 0.025, borderRadius: s * 0.0125, top: s * 0.01, left: s * 0.01 }]} />
          </View>
        </View>
        <View style={[styles.eyeStalk, { right: s * 0.05, top: -s * 0.08, width: s * 0.08, height: s * 0.1, backgroundColor: c.primary, borderRadius: s * 0.03 }]}>
          <View style={[styles.eye, { backgroundColor: '#0A0A0A', width: s * 0.07, height: s * 0.07, borderRadius: s * 0.035 }]}>
            <View style={[styles.eyeReflection, { backgroundColor: 'rgba(255,255,255,0.4)', width: s * 0.025, height: s * 0.025, borderRadius: s * 0.0125, top: s * 0.01, left: s * 0.01 }]} />
          </View>
        </View>
        
        {/* 长触须（Antennae） */}
        <Animated.View style={[
          styles.antenna, 
          { 
            left: s * 0.08, 
            top: -s * 0.15,
            width: s * 0.018, 
            height: s * 0.8,
            backgroundColor: c.dark,
            borderRadius: s * 0.009,
            transform: [{ rotate: antennaeRotate }]
          }
        ]} />
        <Animated.View style={[
          styles.antenna, 
          { 
            right: s * 0.08, 
            top: -s * 0.15,
            width: s * 0.018, 
            height: s * 0.8,
            backgroundColor: c.dark,
            borderRadius: s * 0.009,
            transform: [{ rotate: antennaeRotate }]
          }
        ]} />
        {/* 短触须（Antennules） */}
        <View style={[styles.antennule, { left: s * 0.12, top: -s * 0.05, width: s * 0.012, height: s * 0.25, backgroundColor: c.secondary, borderRadius: s * 0.006 }]} />
        <View style={[styles.antennule, { right: s * 0.12, top: -s * 0.05, width: s * 0.012, height: s * 0.25, backgroundColor: c.secondary, borderRadius: s * 0.006 }]} />
      </View>

      {/* ========== 大钳子（Cheliped - 左侧，大） ========== */}
      <Animated.View style={[
        styles.cheliped,
        {
          left: -s * 0.3,
          top: s * 0.85,
          transform: [{ rotate: clawLeftRotate }]
        }
      ]}>
        {/* 基节 Ischium */}
        <View style={[styles.ischium, { width: s * 0.15, height: s * 0.12, backgroundColor: c.claw, borderRadius: s * 0.03 }]} />
        {/* 座节 Merus */}
        <View style={[styles.merus, { left: s * 0.12, width: s * 0.25, height: s * 0.15, backgroundColor: c.claw, borderRadius: s * 0.04 }]}>
          <View style={[styles.merusSpine, { backgroundColor: c.clawDark, right: -s * 0.01, width: s * 0.02, height: s * 0.06, borderRadius: s * 0.01 }]} />
        </View>
        {/* 腕节 Carpus */}
        <View style={[styles.carpus, { left: s * 0.35, width: s * 0.18, height: s * 0.14, backgroundColor: c.claw, borderRadius: s * 0.04 }]}>
          <View style={[styles.carpusSpine, { backgroundColor: c.clawDark, left: s * 0.02, width: s * 0.015, height: s * 0.05, borderRadius: s * 0.008 }]} />
        </View>
        {/* 掌节 Palm */}
        <View style={[styles.palm, { left: s * 0.5, width: s * 0.35, height: s * 0.32, backgroundColor: c.claw, borderRadius: s * 0.08 }]}>
          {/* 掌节纹理 */}
          <View style={[styles.palmTexture, { backgroundColor: c.clawDark, width: s * 0.25, height: s * 0.015, borderRadius: s * 0.008 }]} />
          {/* 指节 Dactyl（上指） */}
          <View style={[styles.dactyl, { top: -s * 0.04, width: s * 0.35, height: s * 0.12, backgroundColor: c.clawDark, borderRadius: s * 0.03 }]}>
            {/* 锯齿 */}
            <View style={[styles.tooth, { left: s * 0.05, width: s * 0.015, height: s * 0.04, backgroundColor: c.highlight }]} />
            <View style={[styles.tooth, { left: s * 0.12, width: s * 0.015, height: s * 0.035, backgroundColor: c.highlight }]} />
            <View style={[styles.tooth, { left: s * 0.19, width: s * 0.015, height: s * 0.03, backgroundColor: c.highlight }]} />
            <View style={[styles.tooth, { left: s * 0.26, width: s * 0.015, height: s * 0.025, backgroundColor: c.highlight }]} />
          </View>
          {/* 不动指 Pollex（下指） */}
          <View style={[styles.pollex, { bottom: -s * 0.04, width: s * 0.32, height: s * 0.1, backgroundColor: c.clawDark, borderRadius: s * 0.03 }]}>
            <View style={[styles.tooth, { left: s * 0.06, width: s * 0.012, height: s * 0.035, backgroundColor: c.highlight }]} />
            <View style={[styles.tooth, { left: s * 0.13, width: s * 0.012, height: s * 0.03, backgroundColor: c.highlight }]} />
            <View style={[styles.tooth, { left: s * 0.2, width: s * 0.012, height: s * 0.025, backgroundColor: c.highlight }]} />
          </View>
          {/* 掌节高光 */}
          <View style={[styles.palmHighlight, { backgroundColor: c.highlight, top: s * 0.06, left: s * 0.08, width: s * 0.12, height: s * 0.05, borderRadius: s * 0.025 }]} />
        </View>
      </Animated.View>

      {/* ========== 小钳子（右侧，小） ========== */}
      <Animated.View style={[
        styles.cheliped,
        {
          left: -s * 0.25,
          top: s * 0.1,
          transform: [{ rotate: clawRightRotate }]
        }
      ]}>
        <View style={[styles.ischium, { width: s * 0.12, height: s * 0.1, backgroundColor: c.claw, borderRadius: s * 0.025 }]} />
        <View style={[styles.merus, { left: s * 0.1, width: s * 0.18, height: s * 0.1, backgroundColor: c.claw, borderRadius: s * 0.03 }]} />
        <View style={[styles.carpus, { left: s * 0.26, width: s * 0.12, height: s * 0.1, backgroundColor: c.claw, borderRadius: s * 0.03 }]} />
        <View style={[styles.palmSmall, { left: s * 0.36, width: s * 0.22, height: s * 0.2, backgroundColor: c.claw, borderRadius: s * 0.05 }]}>
          <View style={[styles.dactylSmall, { top: -s * 0.03, width: s * 0.22, height: s * 0.08, backgroundColor: c.clawDark, borderRadius: s * 0.02 }]} />
          <View style={[styles.pollexSmall, { bottom: -s * 0.03, width: s * 0.2, height: s * 0.07, backgroundColor: c.clawDark, borderRadius: s * 0.02 }]} />
        </View>
      </Animated.View>

      {/* ========== 步足 Walking Legs ========== */}
      <View style={[styles.walkingLegs, { left: s * 0.1, top: s * 0.7 }]}>
        {[0, 1, 2, 3, 4].map((i) => (
          <View key={i} style={[
            styles.walkingLeg,
            {
              left: i * s * 0.2,
              width: s * 0.02,
              height: s * 0.28,
              backgroundColor: c.primary,
              borderRadius: s * 0.01,
            }
          ]}>
            {/* 腿节关节 */}
            <View style={[styles.legJoint, { backgroundColor: c.dark, width: s * 0.025, height: s * 0.025, borderRadius: s * 0.0125, top: '35%' }]} />
            {/* 爪尖 */}
            <View style={[styles.legClaw, { backgroundColor: c.dark, width: s * 0.015, height: s * 0.04, borderRadius: s * 0.008, bottom: -s * 0.02 }]} />
          </View>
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
    const duration = 9000 + Math.random() * 6000;
    Animated.loop(
      Animated.sequence([
        Animated.delay(delay),
        Animated.parallel([
          Animated.timing(translateY, { toValue: -POND_HEIGHT - 80, duration, useNativeDriver: true }),
          Animated.timing(opacity, { toValue: 0.25, duration: 800, useNativeDriver: true }),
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
      backgroundColor: 'rgba(160, 200, 220, 0.08)',
      borderWidth: 0.5, borderColor: 'rgba(160, 200, 220, 0.12)',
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
    const margin = 60;
    for (let i = 0; i < types.normal; i++) positions.push({ x: margin + Math.random() * (width - margin * 2), y: 65 + Math.random() * (POND_HEIGHT - 140), type: 'normal', size: 48 + Math.random() * 6 });
    for (let i = 0; i < types.golden; i++) positions.push({ x: margin + Math.random() * (width - margin * 2), y: 55 + Math.random() * (POND_HEIGHT - 120), type: 'golden', size: 52 + Math.random() * 5 });
    for (let i = 0; i < types.rainbow; i++) positions.push({ x: margin + Math.random() * (width - margin * 2), y: 50 + Math.random() * (POND_HEIGHT - 110), type: 'rainbow', size: 55 + Math.random() * 6 });
    return positions;
  }, [lobsterConfig]);

  const bubbles = useMemo(() => Array.from({ length: isActive ? 5 : 2 }, (_, i) => ({ id: i, x: 20 + Math.random() * (width - 40), delay: i * 1000 + Math.random() * 600, size: 2 + Math.random() * 3 })), [isActive]);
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
  
  // 尾扇
  tailFan: { position: 'absolute' },
  tailCenter: { position: 'absolute', left: 0, top: '35%' },
  tailUpper: { position: 'absolute', right: 0 },
  tailOuter: { position: 'absolute' },
  
  // 腹部
  abdomen: { position: 'absolute', flexDirection: 'row' },
  abSegment: { position: 'absolute' },
  segmentRing: { position: 'absolute', height: 1.5, borderRadius: 0.75, opacity: 0.25 },
  sideSpike: { position: 'absolute', width: 3, height: 3, borderRadius: 1.5 },
  swimmeret: { position: 'absolute', opacity: 0.65 },
  
  // 头胸部
  thorax: { position: 'absolute' },
  carapaceLine: { position: 'absolute', left: '10%', height: 1, borderRadius: 0.5, opacity: 0.2 },
  shellSpot: { position: 'absolute', borderRadius: 999 },
  thoraxHighlight: { position: 'absolute', opacity: 0.2 },
  
  // 头部
  head: { position: 'absolute' },
  rostrum: { position: 'absolute' },
  rostrumTooth: { position: 'absolute', borderRadius: 1 },
  eyeStalk: { position: 'absolute', alignItems: 'center', justifyContent: 'center' },
  eye: { borderRadius: 999, alignItems: 'center', justifyContent: 'center' },
  eyeReflection: { position: 'absolute' },
  antenna: { position: 'absolute' },
  antennule: { position: 'absolute' },
  
  // 钳子
  cheliped: { position: 'absolute' },
  ischium: { borderRadius: 4 },
  merus: { position: 'absolute', borderRadius: 5 },
  merusSpine: { position: 'absolute', borderRadius: 2 },
  carpus: { position: 'absolute', borderRadius: 5 },
  carpusSpine: { position: 'absolute', borderRadius: 2 },
  palm: { position: 'absolute', borderRadius: 10 },
  palmTexture: { position: 'absolute', top: '40%', left: '15%', borderRadius: 3 },
  dactyl: { position: 'absolute', borderRadius: 4 },
  pollex: { position: 'absolute', borderRadius: 4 },
  tooth: { position: 'absolute', borderRadius: 1.5 },
  palmHighlight: { position: 'absolute', opacity: 0.25 },
  palmSmall: { position: 'absolute', borderRadius: 6 },
  dactylSmall: { position: 'absolute', borderRadius: 3 },
  pollexSmall: { position: 'absolute', borderRadius: 3 },
  
  // 步足
  walkingLegs: { position: 'absolute', flexDirection: 'row' },
  walkingLeg: { position: 'absolute', bottom: 0 },
  legJoint: { position: 'absolute' },
  legClaw: { position: 'absolute' },
});
