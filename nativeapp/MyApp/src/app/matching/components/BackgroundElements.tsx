// src/app/matching/components/BackgroundElements.tsx
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export const BackgroundElements = () => {
  return (
    <View style={styles.container} pointerEvents="none">
      <Text style={[styles.heart, styles.heart1]}>💖</Text>
      <Text style={[styles.heart, styles.heart2]}>💜</Text>
      <Text style={[styles.heart, styles.heart3]}>💙</Text>
      <Text style={[styles.heart, styles.heart4]}>💗</Text>
      <Text style={[styles.heart, styles.heart5]}>💞</Text>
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
  heart: {
    position: 'absolute',
    fontSize: 20,
    opacity: 0.3,
  },
  heart1: {
    top: 80,
    left: 40,
    opacity: 0.3,
  },
  heart2: {
    top: 160,
    right: 32,
    opacity: 0.4,
  },
  heart3: {
    top: 240,
    left: 24,
    opacity: 0.2,
  },
  heart4: {
    bottom: 160,
    right: 48,
    opacity: 0.25,
  },
  heart5: {
    bottom: 240,
    left: 48,
    opacity: 0.3,
  },
}); 