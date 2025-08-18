// src/app/matching/components/FeatureList.tsx
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';

const features = [
  { 
    icon: '✨', 
    title: 'AI 알고리즘', 
    desc: '정교한 분석으로 높은 매칭율',
    bgColors: ['#6366f1', '#8b5cf6']
  },
  { 
    icon: '🎯', 
    title: '맞춤 추천', 
    desc: '당신만을 위한 개인화된 매칭',
    bgColors: ['#8b5cf6', '#ec4899']
  },
  { 
    icon: '⚡', 
    title: '빠른 매칭', 
    desc: '실시간으로 최적의 상대 찾기',
    bgColors: ['#ec4899', '#ef4444']
  }
];

export const FeatureList = () => {
  return (
    <View style={styles.container}>
      {features.map((feature, index) => (
        <View key={index} style={styles.featureCard}>
          <View style={styles.iconContainer}>
            <LinearGradient
              colors={feature.bgColors}
              style={styles.iconGradient}
            >
              <Text style={styles.icon}>{feature.icon}</Text>
            </LinearGradient>
          </View>
          <View style={styles.textContainer}>
            <Text style={styles.title}>{feature.title}</Text>
            <Text style={styles.description}>{feature.desc}</Text>
          </View>
        </View>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    maxWidth: 320,
    marginBottom: 48,
  },
  featureCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderColor: 'rgba(255, 255, 255, 0.2)',
    borderWidth: 1,
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 12,
    marginRight: 16,
  },
  iconGradient: {
    flex: 1,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  icon: {
    fontSize: 24,
  },
  textContainer: {
    flex: 1,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    color: '#ffffff',
    marginBottom: 4,
  },
  description: {
    fontSize: 14,
    color: '#d1d5db',
    lineHeight: 18,
  },
}); 