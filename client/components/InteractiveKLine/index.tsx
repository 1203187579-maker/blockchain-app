import React, { useMemo, useState, useRef } from 'react';
import { View, StyleSheet, Dimensions, ScrollView, Text, TouchableOpacity } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedProps,
  withTiming,
  withDelay,
  Easing,
} from 'react-native-reanimated';
import Svg, { Path, Defs, LinearGradient, Stop, ClipPath, Rect, G, Line, Text as SvgText } from 'react-native-svg';
import { GestureDetector, Gesture, GestureHandlerRootView } from 'react-native-gesture-handler';

const AnimatedPath = Animated.createAnimatedComponent(Path);
const AnimatedRect = Animated.createAnimatedComponent(Rect);
const AnimatedG = Animated.createAnimatedComponent(G);

// K线周期配置
export type KLineInterval = '1m' | '5m' | '15m' | '1h' | '4h' | '1d' | '1w' | '1M';

export const INTERVAL_CONFIG: Record<KLineInterval, { label: string; shortLabel: string }> = {
  '1m': { label: '1分钟', shortLabel: '分' },
  '5m': { label: '5分钟', shortLabel: '5分' },
  '15m': { label: '15分钟', shortLabel: '15分' },
  '1h': { label: '1小时', shortLabel: '时' },
  '4h': { label: '4小时', shortLabel: '4时' },
  '1d': { label: '1天', shortLabel: '日' },
  '1w': { label: '1周', shortLabel: '周' },
  '1M': { label: '1月', shortLabel: '月' },
};

interface CandleData {
  time: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

interface InteractiveKLineProps {
  data: CandleData[];
  width?: number;
  height?: number;
  color?: string;
  animationDuration?: number;
  autoPlay?: boolean;
  showVolume?: boolean;
  interval: KLineInterval;
  onIntervalChange: (interval: KLineInterval) => void;
}

export const InteractiveKLine: React.FC<InteractiveKLineProps> = ({
  data,
  width: propWidth,
  height = 200,
  color = '#F59E0B',
  animationDuration = 2000,
  autoPlay = true,
  showVolume = true,
  interval,
  onIntervalChange,
}) => {
  const screenWidth = Dimensions.get('window').width;
  const width = propWidth || screenWidth;
  
  // 缩放和平移状态
  const [scale, setScale] = useState(1);
  const [translateX, setTranslateX] = useState(0);
  const [isZoomed, setIsZoomed] = useState(false);
  
  const lastScale = useRef(1);
  const lastTranslateX = useRef(0);

  // 动画进度
  const progress = useSharedValue(0);
  const clipWidth = useSharedValue(0);

  // 计算蜡烛图路径和统计数据
  const { candlePaths, volumePaths, linePath, areaPath, maxPrice, minPrice, maxVolume, priceRange } = useMemo(() => {
    if (!data || data.length < 1) {
      return { candlePaths: [], volumePaths: [], linePath: '', areaPath: '', maxPrice: 0, minPrice: 0, maxVolume: 0, priceRange: 0 };
    }

    const padding = { top: 20, bottom: showVolume ? 60 : 20, left: 10, right: 10 };
    const chartWidth = width - padding.left - padding.right;
    const chartHeight = height - padding.top - padding.bottom;
    const volumeHeight = showVolume ? 40 : 0;
    const priceChartHeight = chartHeight - volumeHeight;

    const prices = data.flatMap(d => [d.high, d.low]);
    const maxP = Math.max(...prices);
    const minP = Math.min(...prices);
    const range = maxP - minP || 1;

    const maxVol = Math.max(...data.map(d => d.volume), 0.001);

    // 计算蜡烛图路径
    const candleW = Math.max(chartWidth / data.length * 0.8, 2);
    const candleGap = chartWidth / data.length;

    const candles: { path: string; color: string; x: number }[] = [];
    const volumes: { path: string; color: string }[] = [];

    data.forEach((candle, i) => {
      const x = padding.left + i * candleGap + candleGap / 2;
      const isGreen = candle.close >= candle.open;
      const candleColor = isGreen ? '#22C55E' : '#EF4444';

      // 开盘价和收盘价的Y坐标
      const openY = padding.top + priceChartHeight - ((candle.open - minP) / range) * priceChartHeight;
      const closeY = padding.top + priceChartHeight - ((candle.close - minP) / range) * priceChartHeight;
      const highY = padding.top + priceChartHeight - ((candle.high - minP) / range) * priceChartHeight;
      const lowY = padding.top + priceChartHeight - ((candle.low - minP) / range) * priceChartHeight;

      // 蜡烛身体
      const bodyTop = Math.min(openY, closeY);
      const bodyHeight = Math.max(Math.abs(closeY - openY), 1);

      // 蜡烛路径
      const candlePath = `
        M ${x} ${highY}
        L ${x} ${bodyTop}
        M ${x} ${bodyTop + bodyHeight}
        L ${x} ${lowY}
        M ${x - candleW / 2} ${bodyTop}
        L ${x + candleW / 2} ${bodyTop}
        L ${x + candleW / 2} ${bodyTop + bodyHeight}
        L ${x - candleW / 2} ${bodyTop + bodyHeight}
        Z
      `;

      candles.push({ path: candlePath, color: candleColor, x });

      // 成交量柱
      const volHeight = (candle.volume / maxVol) * volumeHeight;
      const volY = height - padding.bottom - volHeight;
      const volPath = `
        M ${x - candleW / 2} ${volY}
        L ${x + candleW / 2} ${volY}
        L ${x + candleW / 2} ${height - padding.bottom}
        L ${x - candleW / 2} ${height - padding.bottom}
        Z
      `;
      volumes.push({ path: volPath, color: candleColor });
    });

    // 收盘价折线路径
    const closePoints = data.map((candle, i) => {
      const x = padding.left + i * candleGap + candleGap / 2;
      const y = padding.top + priceChartHeight - ((candle.close - minP) / range) * priceChartHeight;
      return { x, y };
    });

    let lineD = '';
    let areaD = '';
    if (closePoints.length > 0) {
      lineD = `M ${closePoints[0].x} ${closePoints[0].y}`;
      for (let i = 1; i < closePoints.length; i++) {
        lineD += ` L ${closePoints[i].x} ${closePoints[i].y}`;
      }
      areaD = `${lineD} L ${closePoints[closePoints.length - 1].x} ${padding.top + priceChartHeight} L ${closePoints[0].x} ${padding.top + priceChartHeight} Z`;
    }

    return { 
      candlePaths: candles, 
      volumePaths: volumes, 
      linePath: lineD, 
      areaPath: areaD, 
      maxPrice: maxP, 
      minPrice: minP, 
      maxVolume: maxVol,
      priceRange: range 
    };
  }, [data, width, height, showVolume]);

  // 手势处理
  const pinchGesture = Gesture.Pinch()
    .onUpdate((e) => {
      const newScale = Math.max(1, Math.min(lastScale.current * e.scale, 5));
      setScale(newScale);
      setIsZoomed(newScale > 1.2);
    })
    .onEnd(() => {
      lastScale.current = scale;
    });

  const panGesture = Gesture.Pan()
    .onUpdate((e) => {
      if (isZoomed) {
        const maxTranslate = (scale - 1) * width / 2;
        const newTranslate = Math.max(-maxTranslate, Math.min(maxTranslate, lastTranslateX.current + e.translationX));
        setTranslateX(newTranslate);
      }
    })
    .onEnd(() => {
      lastTranslateX.current = translateX;
    });

  const composedGesture = Gesture.Simultaneous(pinchGesture, panGesture);

  // 格式化价格标签
  const formatPriceLabel = (price: number) => {
    if (price >= 1000) return price.toFixed(0);
    if (price >= 1) return price.toFixed(2);
    return price.toFixed(4);
  };

  // 生成价格标签
  const priceLabels = useMemo(() => {
    if (!maxPrice || !minPrice) return [];
    const labels = [];
    const steps = 4;
    for (let i = 0; i <= steps; i++) {
      const price = minPrice + (maxPrice - minPrice) * (1 - i / steps);
      labels.push({
        price: formatPriceLabel(price),
        y: 20 + (height - 80) * (i / steps),
      });
    }
    return labels;
  }, [maxPrice, minPrice, height]);

  // 动画
  const animatedLineProps = useAnimatedProps(() => {
    const strokeDashoffset = linePath.length * (1 - progress.value);
    return { strokeDashoffset };
  });

  const animatedClipProps = useAnimatedProps(() => {
    return { width: clipWidth.value };
  });

  // 周期选择器
  const intervals: KLineInterval[] = ['1m', '5m', '15m', '1h', '4h', '1d', '1w', '1M'];

  return (
    <View style={[styles.container, { width, height }]}>
      {/* 周期选择器 */}
      <View style={styles.intervalSelector}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {intervals.map((int) => (
            <TouchableOpacity
              key={int}
              style={[styles.intervalBtn, interval === int && styles.intervalBtnActive]}
              onPress={() => onIntervalChange(int)}
            >
              <Text style={[styles.intervalText, interval === int && styles.intervalTextActive]}>
                {INTERVAL_CONFIG[int].shortLabel}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* K线图区域 */}
      <GestureDetector gesture={composedGesture}>
        <Animated.View style={[styles.chartContainer, { transform: [{ scale }, { translateX }] }]}>
          {data && data.length > 0 ? (
            <Svg width={width} height={height - 35}>
              <Defs>
                <LinearGradient id="goldGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                  <Stop offset="0%" stopColor={color} stopOpacity="0.3" />
                  <Stop offset="100%" stopColor={color} stopOpacity="0.05" />
                </LinearGradient>
                <LinearGradient id="lineGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                  <Stop offset="0%" stopColor={color} stopOpacity="0.5" />
                  <Stop offset="50%" stopColor={color} stopOpacity="1" />
                  <Stop offset="100%" stopColor={color} stopOpacity="0.8" />
                </LinearGradient>
                <ClipPath id="revealClip">
                  <AnimatedRect x={0} y={0} animatedProps={animatedClipProps} height={height} />
                </ClipPath>
              </Defs>

              {/* 价格标签 */}
              {priceLabels.map((label, i) => (
                <G key={i}>
                  <Line
                    x1={width - 50}
                    y1={label.y}
                    x2={width - 10}
                    y2={label.y}
                    stroke="#333"
                    strokeWidth={0.5}
                    strokeDasharray="2,2"
                  />
                  <SvgText
                    x={width - 8}
                    y={label.y + 4}
                    fill="#666"
                    fontSize={10}
                    textAnchor="end"
                  >
                    ${label.price}
                  </SvgText>
                </G>
              ))}

              {/* 成交量柱 */}
              {showVolume && volumePaths.map((vol, i) => (
                <Path
                  key={`vol-${i}`}
                  d={vol.path}
                  fill={vol.color}
                  opacity={0.5}
                />
              ))}

              {/* 蜡烛图 */}
              {candlePaths.map((candle, i) => (
                <Path
                  key={`candle-${i}`}
                  d={candle.path}
                  fill={candle.color}
                  stroke={candle.color}
                  strokeWidth={1}
                />
              ))}

              {/* 收盘价折线（覆盖） */}
              {linePath && (
                <>
                  <Path
                    d={areaPath}
                    fill="url(#goldGradient)"
                    clipPath="url(#revealClip)"
                  />
                  <AnimatedPath
                    d={linePath}
                    stroke="url(#lineGradient)"
                    strokeWidth={1.5}
                    fill="none"
                    strokeDasharray={linePath.length}
                    animatedProps={animatedLineProps}
                  />
                </>
              )}
            </Svg>
          ) : (
            <View style={[styles.noData, { height: height - 35 }]}>
              <Text style={styles.noDataText}>暂无K线数据</Text>
            </View>
          )}
        </Animated.View>
      </GestureDetector>

      {/* 缩放提示 */}
      {isZoomed && (
        <View style={styles.zoomHint}>
          <Text style={styles.zoomHintText}>双指缩放中 | 双击重置</Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: 'transparent',
  },
  intervalSelector: {
    flexDirection: 'row',
    paddingVertical: 8,
    paddingHorizontal: 10,
  },
  intervalBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginRight: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  intervalBtnActive: {
    backgroundColor: '#F59E0B',
  },
  intervalText: {
    color: '#888',
    fontSize: 12,
  },
  intervalTextActive: {
    color: '#000',
    fontWeight: '600',
  },
  chartContainer: {
    flex: 1,
  },
  noData: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  noDataText: {
    color: '#666',
    fontSize: 14,
  },
  zoomHint: {
    position: 'absolute',
    bottom: 10,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  zoomHintText: {
    color: '#888',
    fontSize: 10,
    backgroundColor: 'rgba(0,0,0,0.5)',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
});

export default InteractiveKLine;
