// src/app/profile/components/BackgroundElements.tsx
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export const BackgroundElements = () => {
  return (
    <View style={styles.container} pointerEvents="none">
      {/* 배경 하트들 */}
      <Text style={[styles.icon, styles.heart1]}>💖</Text>
      <Text style={[styles.icon, styles.heart2]}>💜</Text>
      <Text style={[styles.icon, styles.heart3]}>💙</Text>
      <Text style={[styles.icon, styles.heart4]}>💖</Text>
      <Text style={[styles.icon, styles.heart5]}>💜</Text>
      
      {/* 별 아이콘들 */}
      <Text style={[styles.icon, styles.star1]}>⭐</Text>
      <Text style={[styles.icon, styles.star2]}>✨</Text>
      
      {/* 사용자 아이콘들 */}
      <Text style={[styles.icon, styles.user1]}>👤</Text>
      <Text style={[styles.icon, styles.user2]}>👥</Text>
      
      {/* 그라데이션 오버레이 */}
      <View style={[styles.gradient, styles.gradient1]} />
      <View style={[styles.gradient, styles.gradient2]} />
      <View style={[styles.gradient, styles.gradient3]} />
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
  // 하트 위치들
  heart1: {
    top: 64,
    left: 32,
    fontSize: 24,
  },
  heart2: {
    top: 128,
    right: 24,
    fontSize: 32,
  },
  heart3: {
    top: 192,
    left: 16,
    fontSize: 16,
  },
  heart4: {
    bottom: 128,
    right: 32,
    fontSize: 20,
  },
  heart5: {
    bottom: 192,
    left: 32,
    fontSize: 28,
  },
  // 별 위치들
  star1: {
    top: 96,
    right: 48,
    fontSize: 20,
  },
  star2: {
    bottom: 160,
    left: 48,
    fontSize: 16,
  },
  // 사용자 아이콘 위치들
  user1: {
    top: 160,
    left: 24,
    fontSize: 24,
  },
  user2: {
    bottom: 96,
    right: 16,
    fontSize: 20,
  },
  // 그라데이션들
  gradient: {
    position: 'absolute',
    borderRadius: 100,
    opacity: 0.1,
  },
  gradient1: {
    top: 0,
    left: 0,
    width: 128,
    height: 128,
    backgroundColor: '#ec4899', // pink-500
  },
  gradient2: {
    bottom: 0,
    right: 0,
    width: 160,
    height: 160,
    backgroundColor: '#8b5cf6', // purple-500
  },
  gradient3: {
    top: '50%',
    left: '50%',
    width: 192,
    height: 192,
    backgroundColor: '#6366f1', // indigo-500
    transform: [{ translateX: -96 }, { translateY: -96 }],
  },
}); 