import React, { useState } from 'react';
import { View, TouchableOpacity, Text, StyleSheet, StatusBar } from 'react-native';

export default function LoginScreen() {
  const [count, setCount] = useState(0);

  return (
    <View style={styles.container}>
      <StatusBar style="light" backgroundColor="#000000" />
      
      <Text style={styles.title}>点击测试</Text>
      <Text style={styles.count}>点击次数: {count}</Text>
      
      <TouchableOpacity 
        style={styles.button}
        onPress={() => setCount(c => c + 1)}
        activeOpacity={0.7}
      >
        <Text style={styles.buttonText}>点击我</Text>
      </TouchableOpacity>

      <TouchableOpacity 
        style={[styles.button, { marginTop: 20, backgroundColor: '#F59E0B' }]}
        onPress={() => setCount(0)}
        activeOpacity={0.7}
      >
        <Text style={styles.buttonText}>重置</Text>
      </TouchableOpacity>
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
  },
  buttonText: {
    color: '#000000',
    fontSize: 18,
    fontWeight: '600',
  },
});
