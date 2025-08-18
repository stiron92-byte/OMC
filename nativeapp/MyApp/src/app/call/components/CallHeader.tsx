// src/app/call/components/CallHeader.tsx
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export const CallHeader = () => {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>88통화</Text>
      <Text style={styles.subtitle}>
        매일 오후 8시, 새로운 인연을 만나보세요
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingVertical: 16, // 32 → 16으로 줄임 (공통 헤더와 연결)
    paddingHorizontal: 16,
    // backgroundColor: '#1e1b4b', // 공통 헤더와 동일한 배경색
  },
  title: {
    fontSize: 28, // 32 → 28로 약간 줄임
    fontWeight: 'bold',
    color: '#ffffff',
    marginBottom: 6, // 8 → 6으로 줄임
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 15, // 16 → 15로 약간 줄임
    color: '#d1d5db',
    textAlign: 'center',
    lineHeight: 22, // 24 → 22로 줄임
  },
}); 