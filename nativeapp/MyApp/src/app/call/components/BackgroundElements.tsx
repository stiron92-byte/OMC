// src/app/call/components/BackgroundElements.tsx
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export const BackgroundElements = () => {
  return (
    <View style={styles.container} pointerEvents="none">
      {/* 통화 관련 아이콘들 */}
      <Text style={[styles.icon, styles.phone1]}>📞</Text>
      <Text style={[styles.icon, styles.phone2]}>☎️</Text>
      <Text style={[styles.icon, styles.heart1]}>💖</Text>
      <Text style={[styles.icon, styles.heart2]}>💕</Text>
      <Text style={[styles.icon, styles.heart3]}>💗</Text>
      
      {/* 시간 관련 아이콘 */}
      <Text style={[styles.icon, styles.clock1]}>🕐</Text>
      <Text style={[styles.icon, styles.star1]}>⭐</Text>
      
      {/* 배경 도형들 */}
      <View style={[styles.shape, styles.shape1]} />
      <View style={[styles.shape, styles.shape2]} />
      <View style={[styles.shape, styles.shape3]} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: -1,
  },
  icon: {
    position: 'absolute',
    fontSize: 20,
    opacity: 0.15,
  },
  // 통화 아이콘들
  phone1: {
    top: 80,
    left: 32,
    fontSize: 24,
    opacity: 0.2,
  },
  phone2: {
    top: 200,
    right: 40,
    fontSize: 28,
    opacity: 0.15,
  },
  // 하트 아이콘들
  heart1: {
    top: 140,
    right: 24,
    fontSize: 20,
    opacity: 0.2,
  },
  heart2: {
    top: 320,
    left: 24,
    fontSize: 24,
    opacity: 0.15,
  },
  heart3: {
    bottom: 160,
    right: 32,
    fontSize: 16,
    opacity: 0.25,
  },
  // 시간/별 아이콘들
  clock1: {
    top: 260,
    right: 60,
    fontSize: 20,
    opacity: 0.2,
  },
  star1: {
    bottom: 240,
    left: 40,
    fontSize: 18,
    opacity: 0.2,
  },
  // 배경 도형들
  shape: {
    position: 'absolute',
    borderRadius: 100,
    opacity: 0.08,
  },
  shape1: {
    top: 120,
    left: 16,
    width: 80,
    height: 80,
    backgroundColor: '#8b5cf6', // purple-500
  },
  shape2: {
    bottom: 200,
    right: 16,
    width: 120,
    height: 120,
    backgroundColor: '#ec4899', // pink-500
  },
  shape3: {
    top: '45%',
    left: '60%',
    width: 60,
    height: 60,
    backgroundColor: '#3b82f6', // blue-500
    transform: [{ translateX: -30 }, { translateY: -30 }],
  },
}); 