import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export const BackgroundElements = () => {
  return (
    <View style={styles.background} pointerEvents="none">
      {/* FAQ 관련 아이콘들 */}
      <Text style={[styles.icon, styles.icon1]}>❓</Text>
      <Text style={[styles.icon, styles.icon2]}>💡</Text>
      <Text style={[styles.icon, styles.icon3]}>📝</Text>
      <Text style={[styles.icon, styles.icon4]}>❗</Text>
      <Text style={[styles.icon, styles.icon5]}>💭</Text>
      <Text style={[styles.icon, styles.icon6]}>🔍</Text>
      <Text style={[styles.icon, styles.icon7]}>📋</Text>
      
      {/* 배경 모양들 */}
      <View style={[styles.shape, styles.shape1]} />
      <View style={[styles.shape, styles.shape2]} />
      <View style={[styles.shape, styles.shape3]} />
    </View>
  );
};

const styles = StyleSheet.create({
  background: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: -1,
  },
  icon: {
    position: 'absolute',
    fontSize: 24,
    opacity: 0.1,
    color: '#ffffff',
  },
  icon1: {
    top: 120,
    left: 30,
  },
  icon2: {
    top: 200,
    right: 40,
  },
  icon3: {
    top: 300,
    left: 50,
  },
  icon4: {
    top: 400,
    right: 30,
  },
  icon5: {
    top: 500,
    left: 40,
  },
  icon6: {
    top: 600,
    right: 50,
  },
  icon7: {
    top: 700,
    left: 60,
  },
  shape: {
    position: 'absolute',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 50,
  },
  shape1: {
    width: 100,
    height: 100,
    top: 150,
    right: -20,
  },
  shape2: {
    width: 80,
    height: 80,
    top: 350,
    left: -15,
  },
  shape3: {
    width: 120,
    height: 120,
    top: 550,
    right: -30,
  },
}); 