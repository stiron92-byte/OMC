// src/app/matching/components/MatchingProgress.tsx
import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, SafeAreaView, StatusBar, Animated } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';

export const MatchingProgress = () => {
  const spinValue = useRef(new Animated.Value(0)).current;
  const progressValue = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // 회전 애니메이션
    const spinAnimation = Animated.loop(
      Animated.timing(spinValue, {
        toValue: 1,
        duration: 2000,
        useNativeDriver: true,
      })
    );

    // 프로그레스 바 애니메이션
    const progressAnimation = Animated.timing(progressValue, {
      toValue: 0.7,
      duration: 3000,
      useNativeDriver: false,
    });

    spinAnimation.start();
    progressAnimation.start();

    return () => {
      spinAnimation.stop();
    };
  }, [spinValue, progressValue]);

  const spin = spinValue.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#1e1b4b" />
      
      {/* Background Hearts */}
      <View style={styles.backgroundElements} pointerEvents="none">
        <Text style={[styles.heart, styles.heart1]}>💖</Text>
        <Text style={[styles.heart, styles.heart2]}>💜</Text>
        <Text style={[styles.heart, styles.heart3]}>💙</Text>
      </View>

      {/* Matching Progress Content */}
      <View style={styles.content}>
        <View style={styles.centerContent}>
          <View style={styles.iconContainer}>
            <LinearGradient
              colors={['#ec4899', '#8b5cf6', '#6366f1']}
              style={styles.iconGradient}
            >
              <Animated.Text 
                style={[
                  styles.iconText,
                  { transform: [{ rotate: spin }] }
                ]}
              >
                ✨
              </Animated.Text>
            </LinearGradient>
          </View>
          
          <Text style={styles.title}>매칭 중...</Text>
          
          <Text style={styles.subtitle}>
            AI가 최적의 상대를{'\n'}
            찾고 있습니다
          </Text>

          <View style={styles.progressContainer}>
            <View style={styles.progressBar}>
              <Animated.View 
                style={[
                  styles.progressFill,
                  {
                    width: progressValue.interpolate({
                      inputRange: [0, 1],
                      outputRange: ['0%', '100%'],
                    }),
                  }
                ]}
              />
            </View>
            <Text style={styles.progressText}>잠시만 기다려주세요...</Text>
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1e1b4b',
  },
  backgroundElements: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 1,
  },
  heart: {
    position: 'absolute',
    fontSize: 20,
    opacity: 0.3,
  },
  heart1: {
    top: 80,
    left: 40,
    color: '#ec4899',
  },
  heart2: {
    top: 160,
    right: 32,
    color: '#8b5cf6',
  },
  heart3: {
    bottom: 160,
    left: 48,
    color: '#6366f1',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
    position: 'relative',
    zIndex: 10,
  },
  centerContent: {
    alignItems: 'center',
  },
  iconContainer: {
    width: 96,
    height: 96,
    borderRadius: 48,
    marginBottom: 32,
    shadowColor: '#ec4899',
    shadowOffset: {
      width: 0,
      height: 8,
    },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 16,
  },
  iconGradient: {
    flex: 1,
    borderRadius: 48,
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconText: {
    fontSize: 48,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#ffffff',
    marginBottom: 16,
  },
  subtitle: {
    fontSize: 18,
    color: '#d1d5db',
    textAlign: 'center',
    lineHeight: 26,
    marginBottom: 32,
  },
  progressContainer: {
    width: '100%',
    maxWidth: 300,
    alignItems: 'center',
  },
  progressBar: {
    width: '100%',
    height: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 4,
    marginBottom: 16,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#ec4899',
    borderRadius: 4,
  },
  progressText: {
    fontSize: 14,
    color: '#9ca3af',
  },
}); 