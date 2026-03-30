import React, { useState } from 'react';
import { View, Text, StyleSheet, StatusBar } from 'react-native';

// 使用原生 web 方式处理点击
const WebButton = ({ title, onPress, style }: { title: string; onPress: () => void; style?: any }) => {
  return (
    <View 
      style={style}
      // @ts-ignore - web only
      onClick={onPress}
      // @ts-ignore - web only
      onTouchEnd={(e: any) => {
        e.preventDefault();
        onPress();
      }}
    >
      <Text style={styles.buttonText}>{title}</Text>
    </View>
  );
};

export default function LoginScreen() {
  const [count, setCount] = useState(0);

  return (
    <View style={styles.container}>
      <StatusBar style="light" backgroundColor="#000000" />
      
      <Text style={styles.title}>点击测试 (Web模式)</Text>
      <Text style={styles.count}>点击次数: {count}</Text>
      
      <View style={styles.row}>
        <View 
          style={styles.button}
          // @ts-ignore
          onClick={() => setCount(c => c + 1)}
          // @ts-ignore
          onTouchEnd={(e: any) => { e.preventDefault(); setCount(c => c + 1); }}
        >
          <Text style={styles.buttonText}>+1</Text>
        </View>
        
        <View 
          style={[styles.button, styles.resetButton]}
          // @ts-ignore
          onClick={() => setCount(0)}
          // @ts-ignore
          onTouchEnd={(e: any) => { e.preventDefault(); setCount(0); }}
        >
          <Text style={styles.buttonText}>重置</Text>
        </View>
      </View>

      <Text style={styles.hint}>如果点击有效，说明是 React Native 组件兼容性问题</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  title: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  count: {
    color: '#F59E0B',
    fontSize: 32,
    fontWeight: 'bold',
    marginBottom: 30,
  },
  row: {
    flexDirection: 'row',
    gap: 20,
  },
  button: {
    backgroundColor: '#22C55E',
    paddingHorizontal: 32,
    paddingVertical: 16,
    borderRadius: 12,
  },
  resetButton: {
    backgroundColor: '#F59E0B',
  },
  buttonText: {
    color: '#000000',
    fontSize: 18,
    fontWeight: '600',
  },
  hint: {
    color: '#6B7280',
    fontSize: 12,
    marginTop: 40,
    textAlign: 'center',
  },
});
