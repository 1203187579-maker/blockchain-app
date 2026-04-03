import React, { useEffect, useMemo, useRef } from 'react';
import { View, StyleSheet, Dimensions, Animated, Easing } from 'react-native';
import Svg, { Path, Defs, LinearGradient, Stop, ClipPath, Rect } from 'react-native-svg';

const AnimatedPath = Animated.createAnimatedComponent(Path);
const AnimatedRect = Animated.createAnimatedComponent(Rect);

interface AnimatedKLineProps {
  data: number[];
  width?: number;
  height?: number;
  color?: string;
  animationDuration?: number;
  autoPlay?: boolean;
}

export const AnimatedKLine: React.FC<AnimatedKLineProps> = ({
  data,
  width: propWidth,
  height = 200,
  color = '#F59E0B',
  animationDuration = 2000,
  autoPlay = true,
}) => {
  const screenWidth = Dimensions.get('window').width;
  const width = propWidth || screenWidth;

  // 动画值
  const progress = useRef(new Animated.Value(0)).current;
  const clipWidth = useRef(new Animated.Value(0)).current;

  // 计算路径
  const { linePath, areaPath } = useMemo(() => {
    if (!data || data.length < 2) {
      return { linePath: '', areaPath: '' };
    }

    const padding = 10;
    const chartWidth = width - padding * 2;
    const chartHeight = height - padding * 2;

    const minVal = Math.min(...data);
    const maxVal = Math.max(...data);
    const range = maxVal - minVal || 1;

    // 计算点位置
    const pts = data.map((value, index) => {
      const x = padding + (index / (data.length - 1)) * chartWidth;
      const y = padding + chartHeight - ((value - minVal) / range) * chartHeight;
      return { x, y };
    });

    // 生成平滑曲线路径
    let lineD = `M ${pts[0].x} ${pts[0].y}`;
    
    for (let i = 1; i < pts.length; i++) {
      const prev = pts[i - 1];
      const curr = pts[i];
      
      const midX = (prev.x + curr.x) / 2;
      const midY = (prev.y + curr.y) / 2;
      
      lineD += ` Q ${prev.x} ${midY}, ${midX} ${midY}`;
      if (i === pts.length - 1) {
        lineD += ` L ${curr.x} ${curr.y}`;
      }
    }

    // 面积路径
    const areaD = `${lineD} L ${pts[pts.length - 1].x} ${height - padding} L ${pts[0].x} ${height - padding} Z`;

    return { linePath: lineD, areaPath: areaD };
  }, [data, width, height]);

  // 启动动画
  useEffect(() => {
    if (autoPlay && data && data.length >= 2) {
      progress.setValue(0);
      clipWidth.setValue(0);
      
      Animated.parallel([
        Animated.timing(progress, {
          toValue: 1,
          duration: animationDuration,
          easing: Easing.out(Easing.quad),
          useNativeDriver: false,
        }),
        Animated.sequence([
          Animated.delay(100),
          Animated.timing(clipWidth, {
            toValue: width,
            duration: animationDuration - 100,
            easing: Easing.out(Easing.quad),
            useNativeDriver: false,
          }),
        ]),
      ]).start();
    }
  }, [data, autoPlay, animationDuration, width]);

  // 插值计算
  const strokeDashoffset = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [linePath.length, 0],
  });

  if (!data || data.length < 2) {
    return <View style={[styles.container, { width, height }]} />;
  }

  return (
    <View style={[styles.container, { width, height }]}>
      <Svg width={width} height={height}>
        <Defs>
          <LinearGradient id="goldGradient" x1="0%" y1="0%" x2="0%" y2="100%">
            <Stop offset="0%" stopColor={color} stopOpacity="0.8" />
            <Stop offset="50%" stopColor={color} stopOpacity="0.4" />
            <Stop offset="100%" stopColor={color} stopOpacity="0.1" />
          </LinearGradient>
          
          <LinearGradient id="lineGradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <Stop offset="0%" stopColor={color} stopOpacity="0.3" />
            <Stop offset="50%" stopColor={color} stopOpacity="1" />
            <Stop offset="100%" stopColor={color} stopOpacity="0.8" />
          </LinearGradient>
          
          <ClipPath id="revealClip">
            <AnimatedRect
              x={0}
              y={0}
              width={clipWidth}
              height={height}
            />
          </ClipPath>
        </Defs>
        
        <Path
          d={areaPath}
          fill="url(#goldGradient)"
          clipPath="url(#revealClip)"
        />
        
        <AnimatedPath
          d={linePath}
          stroke="url(#lineGradient)"
          strokeWidth={2.5}
          fill="none"
          strokeDasharray={linePath.length}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        
        <AnimatedPath
          d={linePath}
          stroke={color}
          strokeWidth={5}
          fill="none"
          strokeDasharray={linePath.length}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity={0.3}
          clipPath="url(#revealClip)"
        />
      </Svg>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: 'transparent',
  },
});

export default AnimatedKLine;
