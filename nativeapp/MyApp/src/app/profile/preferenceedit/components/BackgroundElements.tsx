// src/app/profile/preferenceedit/components/BackgroundElements.tsx
import React from 'react';
import { View, StyleSheet } from 'react-native';

export const BackgroundElements = () => {
  return (
    <View style={styles.container} pointerEvents="none">
      {/* 플로팅 아이콘들 */}
      <View style={[styles.floatingIcon, styles.icon1]}>
        <View style={styles.iconCircle}>
          <View style={styles.iconDot} />
        </View>
      </View>
      
      <View style={[styles.floatingIcon, styles.icon2]}>
        <View style={styles.iconTriangle} />
      </View>
      
      <View style={[styles.floatingIcon, styles.icon3]}>
        <View style={styles.iconSquare} />
      </View>
      
      <View style={[styles.floatingIcon, styles.icon4]}>
        <View style={styles.iconCircle}>
          <View style={styles.iconDot} />
        </View>
      </View>
      
      <View style={[styles.floatingIcon, styles.icon5]}>
        <View style={styles.iconHeart} />
      </View>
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
  floatingIcon: {
    position: 'absolute',
    width: 20,
    height: 20,
  },
  icon1: {
    top: '15%',
    right: '10%',
  },
  icon2: {
    top: '25%',
    left: '8%',
  },
  icon3: {
    top: '40%',
    right: '5%',
  },
  icon4: {
    top: '60%',
    left: '12%',
  },
  icon5: {
    top: '75%',
    right: '15%',
  },
  iconCircle: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: 'rgba(236, 72, 153, 0.3)',
    borderWidth: 2,
    borderColor: 'rgba(236, 72, 153, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(236, 72, 153, 0.8)',
  },
  iconTriangle: {
    width: 0,
    height: 0,
    borderLeftWidth: 10,
    borderRightWidth: 10,
    borderBottomWidth: 17,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderBottomColor: 'rgba(139, 92, 246, 0.4)',
  },
  iconSquare: {
    width: 16,
    height: 16,
    backgroundColor: 'rgba(59, 130, 246, 0.3)',
    borderWidth: 1,
    borderColor: 'rgba(59, 130, 246, 0.5)',
  },
  iconHeart: {
    width: 16,
    height: 14,
    backgroundColor: 'rgba(236, 72, 153, 0.4)',
    transform: [{ rotate: '45deg' }],
    borderRadius: 8,
  },
}); 