import React, { useState } from 'react';
import { View, Text, StyleSheet, StatusBar, Pressable } from 'react-native';

export default function LoginScreen() {
  const [count, setCount] = useState(0);

  return (
    <View style={styles.container}>
      <StatusBar style="light" backgroundColor="#000000" />
      
      <Text style={styles.title}>点击测试</Text>
      <Text style={styles.count}>点击次数: {count}</Text>
      
      <Pressable 
        style={({ pressed }) => [
          styles.button,
          pressed && styles.buttonPressed
        ]}
        onPress={() => setCount(c => c + 1)}
      >
        <Text style={styles.buttonText}>点击我</Text>
      </Pressable>

      <Pressable 
        style={({ pressed }) => [
          styles.button, 
          styles.resetButton,
          pressed && styles.buttonPressed
        ]}
        onPress={() => setCount(0)}
      >
        <Text style={styles.buttonText}>重置</Text>
      </Pressable>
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
    fontSize: 18,
    marginBottom: 30,
  },
  button: {
    backgroundColor: '#22C55E',
    paddingHorizontal: 40,
    paddingVertical: 16,
    borderRadius: 12,
    cursor: 'pointer',
  },
  resetButton: {
    marginTop: 20, 
    backgroundColor: '#F59E0B',
  },
  buttonPressed: {
    opacity: 0.7,
    transform: [{ scale: 0.98 }],
  },
  buttonText: {
    color: '#000000',
    fontSize: 18,
    fontWeight: '600',
    userSelect: 'none',
  },
});
