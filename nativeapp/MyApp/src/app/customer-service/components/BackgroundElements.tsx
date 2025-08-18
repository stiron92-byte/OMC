// src/app/customer-service/components/BackgroundElements.tsx - 배경 요소들
import React from 'react';
import { View, StyleSheet } from 'react-native';

export const BackgroundElements = () => {
  return (
    <View style={styles.container} pointerEvents="none">
      {/* Gradient circles for background decoration */}
      <View style={[styles.circle, styles.circle1]} />
      <View style={[styles.circle, styles.circle2]} />
      <View style={[styles.circle, styles.circle3]} />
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
    borderRadius: 999,
    opacity: 0.1,
  },
  circle1: {
    width: 200,
    height: 200,
    backgroundColor: '#8b5cf6', // purple-500
    top: -100,
    right: -100,
  },
  circle2: {
    width: 150,
    height: 150,
    backgroundColor: '#3b82f6', // blue-500
    bottom: 100,
    left: -75,
  },
  circle3: {
    width: 120,
    height: 120,
    backgroundColor: '#ec4899', // pink-500
    top: '50%',
    right: -60,
  },
}); 