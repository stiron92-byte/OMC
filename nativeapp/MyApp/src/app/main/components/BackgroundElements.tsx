// src/app/main/components/BackgroundElements.tsx
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export const BackgroundElements = () => {
  return (
    <View style={styles.container}>
      {/* Stars */}
      <View style={[styles.star, styles.star1]} />
      <View style={[styles.star, styles.star2]} />
      <View style={[styles.star, styles.star3]} />
      <View style={[styles.star, styles.star4]} />
      
      {/* Floating Hearts */}
      <Text style={[styles.heart, styles.heart1]}>💖</Text>
      <Text style={[styles.heart, styles.heart2]}>💕</Text>
      
      {/* Abstract Shapes */}
      <View style={[styles.abstractShape, styles.shape1]} />
      <View style={[styles.abstractShape, styles.shape2]} />
      
      {/* Curved Line - 곡선은 SVG 대신 View로 표현 */}
      <View style={styles.curvedLine} />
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
    zIndex: 0,
  },
  star: {
    position: 'absolute',
    backgroundColor: '#ffffff',
    borderRadius: 10,
    opacity: 0.6,
  },
  star1: {
    top: 80,
    left: 40,
    width: 4,
    height: 4,
  },
  star2: {
    top: 120,
    right: 80,
    width: 6,
    height: 6,
    opacity: 0.8,
  },
  star3: {
    top: 200,
    left: 100,
    width: 4,
    height: 4,
    opacity: 0.7,
  },
  star4: {
    top: 260,
    right: 120,
    width: 8,
    height: 8,
    opacity: 0.5,
  },
  heart: {
    position: 'absolute',
    fontSize: 32,
    opacity: 0.2,
  },
  heart1: {
    top: 160,
    right: 64,
    opacity: 0.2,
  },
  heart2: {
    bottom: 160,
    left: 48,
    fontSize: 48,
    opacity: 0.15,
  },
  abstractShape: {
    position: 'absolute',
    borderRadius: 100,
  },
  shape1: {
    top: 240,
    left: 32,
    width: 64,
    height: 64,
    backgroundColor: 'rgba(168, 85, 247, 0.2)', // purple-400/20
  },
  shape2: {
    bottom: 240,
    right: 32,
    width: 96,
    height: 96,
    backgroundColor: 'rgba(96, 165, 250, 0.15)', // blue-400/15
  },
  curvedLine: {
    position: 'absolute',
    top: 120,
    right: 0,
    width: 120,
    height: 120,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 60,
    opacity: 0.3,
  },
}); 