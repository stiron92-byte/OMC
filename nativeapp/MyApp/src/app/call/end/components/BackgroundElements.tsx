// src/app/call/end/components/BackgroundElements.tsx
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';

export const BackgroundElements = () => {
  return (
    <>
      {/* Gradient Background */}
      <LinearGradient
        colors={['#1e1b4b', '#7c3aed', '#ec4899']}
        style={styles.gradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      />
      
      {/* Floating Hearts/Icons for Call End */}
      <View style={styles.backgroundElements} pointerEvents="none">
        <Text style={[styles.backgroundIcon, styles.icon1]}>💝</Text>
        <Text style={[styles.backgroundIcon, styles.icon2]}>⭐</Text>
        <Text style={[styles.backgroundIcon, styles.icon3]}>💕</Text>
        <Text style={[styles.backgroundIcon, styles.icon4]}>🎉</Text>
        <Text style={[styles.backgroundIcon, styles.icon5]}>💖</Text>
        <Text style={[styles.backgroundIcon, styles.icon6]}>✨</Text>
      </View>
    </>
  );
};

const styles = StyleSheet.create({
  gradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  backgroundElements: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 1,
  },
  backgroundIcon: {
    position: 'absolute',
    fontSize: 20,
    opacity: 0.08,
  },
  icon1: {
    top: 120,
    left: 30,
  },
  icon2: {
    top: 220,
    right: 40,
  },
  icon3: {
    top: 320,
    left: 50,
  },
  icon4: {
    top: 420,
    right: 30,
  },
  icon5: {
    top: 520,
    left: 40,
  },
  icon6: {
    top: 620,
    right: 50,
  },
}); 