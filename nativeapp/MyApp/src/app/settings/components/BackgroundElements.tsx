// src/app/settings/components/BackgroundElements.tsx
import React from 'react';
import { View, StyleSheet } from 'react-native';

export const BackgroundElements = () => {
  return (
    <View style={styles.container} pointerEvents="none">
      <View style={[styles.circle, styles.circle1]} />
      <View style={[styles.circle, styles.circle2]} />
      <View style={[styles.circle, styles.circle3]} />
      <View style={[styles.circle, styles.circle4]} />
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
    opacity: 0.2,
  },
  circle1: {
    top: 40,
    left: 40,
    width: 80,
    height: 80,
    backgroundColor: '#ec4899', // pink-500
  },
  circle2: {
    top: 128,
    right: 32,
    width: 64,
    height: 64,
    backgroundColor: '#8b5cf6', // purple-500
  },
  circle3: {
    bottom: 160,
    left: 24,
    width: 96,
    height: 96,
    backgroundColor: '#3b82f6', // blue-500
  },
  circle4: {
    bottom: 80,
    right: 48,
    width: 72,
    height: 72,
    backgroundColor: '#6366f1', // indigo-500
  },
}); 