// src/app/signup/components/BackgroundElements.tsx - 회원가입 배경 요소들
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export const BackgroundElements = () => {
  return (
    <View style={styles.container}>
      <Text style={[styles.heart1, { color: 'rgba(244, 114, 182, 0.2)', fontSize: 24 }]}>
        💕
      </Text>
      <Text style={[styles.heart2, { color: 'rgba(196, 181, 253, 0.3)', fontSize: 32 }]}>
        💖
      </Text>
      <Text style={[styles.heart3, { color: 'rgba(165, 180, 252, 0.2)', fontSize: 20 }]}>
        💝
      </Text>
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
    overflow: 'hidden',
    pointerEvents: 'none',
  },
  heart1: {
    position: 'absolute',
    top: 80,
    left: 32,
  },
  heart2: {
    position: 'absolute',
    top: 160,
    right: 24,
  },
  heart3: {
    position: 'absolute',
    bottom: 128,
    right: 32,
  },
  pulse: {
    // React Native doesn't have built-in pulse animation
    // Can be implemented with Animated API if needed
  },
  bounce: {
    // React Native doesn't have built-in bounce animation
    // Can be implemented with Animated API if needed
  },
}); 