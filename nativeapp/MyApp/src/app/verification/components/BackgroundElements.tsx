// src/app/verification/components/BackgroundElements.tsx
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export const BackgroundElements = () => {
  return (
    <View style={styles.container}>
      {/* Stars */}
      <View style={[styles.star, styles.star1]} />
      <View style={[styles.star, styles.star2]} />
      <View style={[styles.star, styles.star3]} />
      
      {/* Hearts */}
      <Text style={[styles.heart, styles.heart1]}>💖</Text>
      
      {/* Abstract Shapes */}
      <View style={[styles.shape, styles.shape1]} />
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
    opacity: 0.3,
  },
  star1: {
    top: 100,
    left: 50,
    width: 4,
    height: 4,
  },
  star2: {
    top: 200,
    right: 80,
    width: 6,
    height: 6,
  },
  star3: {
    top: 300,
    left: 100,
    width: 4,
    height: 4,
  },
  heart: {
    position: 'absolute',
    fontSize: 32,
    opacity: 0.15,
  },
  heart1: {
    top: 250,
    right: 50,
  },
  shape: {
    position: 'absolute',
    borderRadius: 50,
  },
  shape1: {
    bottom: 200,
    left: 30,
    width: 80,
    height: 80,
    backgroundColor: 'rgba(168, 85, 247, 0.1)',
  },
}); 