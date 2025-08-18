// src/app/profile/edit/components/BackgroundElements.tsx
import React from 'react';
import { View, StyleSheet } from 'react-native';

export const BackgroundElements = () => {
  return (
    <View style={styles.container} pointerEvents="none">
      {/* 배경 장식 요소들 */}
      <View style={[styles.circle, styles.circle1]} />
      <View style={[styles.circle, styles.circle2]} />
      <View style={[styles.circle, styles.circle3]} />
      <View style={[styles.circle, styles.circle4]} />
      <View style={[styles.circle, styles.circle5]} />
      
      {/* 그라데이션 효과 원들 */}
      <View style={[styles.gradientCircle, styles.gradientCircle1]} />
      <View style={[styles.gradientCircle, styles.gradientCircle2]} />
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
  circle: {
    position: 'absolute',
    borderRadius: 50,
    backgroundColor: 'rgba(167, 139, 250, 0.1)',
  },
  circle1: {
    width: 24,
    height: 24,
    top: 120,
    left: 32,
    backgroundColor: 'rgba(96, 165, 250, 0.15)',
  },
  circle2: {
    width: 32,
    height: 32,
    top: 180,
    right: 24,
    backgroundColor: 'rgba(167, 139, 250, 0.2)',
  },
  circle3: {
    width: 16,
    height: 16,
    top: 260,
    left: 16,
    backgroundColor: 'rgba(129, 140, 248, 0.15)',
  },
  circle4: {
    width: 20,
    height: 20,
    bottom: 200,
    right: 32,
    backgroundColor: 'rgba(96, 165, 250, 0.15)',
  },
  circle5: {
    width: 28,
    height: 28,
    bottom: 280,
    left: 32,
    backgroundColor: 'rgba(167, 139, 250, 0.2)',
  },
  gradientCircle: {
    position: 'absolute',
    borderRadius: 100,
  },
  gradientCircle1: {
    width: 128,
    height: 128,
    top: 0,
    left: 0,
    backgroundColor: 'rgba(96, 165, 250, 0.1)',
  },
  gradientCircle2: {
    width: 160,
    height: 160,
    bottom: 0,
    right: 0,
    backgroundColor: 'rgba(167, 139, 250, 0.1)',
  },
}); 