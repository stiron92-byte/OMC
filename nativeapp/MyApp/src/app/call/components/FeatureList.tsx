// src/app/call/components/FeatureList.tsx
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

interface CallFeature {
  id: string;
  title: string;
  description: string;
  icon: string;
}

export const FeatureList = () => {
  const callFeatures: CallFeature[] = [
    {
      id: '1',
      title: '익명 보장',
      description: '개인정보 없이 안전하게',
      icon: '🎭',
    },
    {
      id: '2',
      title: '실시간 매칭',
      description: '바로 연결되는 빠른 매칭',
      icon: '⚡',
    },
    {
      id: '3',
      title: '무료 통화',
      description: '추가 요금 없이 자유롭게',
      icon: '💰',
    },
    {
      id: '4',
      title: '신고 시스템',
      description: '부적절한 행동 즉시 신고',
      icon: '🛡️',
    },
  ];

  return (
    <View style={styles.container}>
      <Text style={styles.sectionTitle}>통화 특징</Text>
      <View style={styles.featuresGrid}>
        {callFeatures.map((feature) => (
          <View key={feature.id} style={styles.featureCard}>
            <Text style={styles.featureIcon}>{feature.icon}</Text>
            <Text style={styles.featureTitle}>{feature.title}</Text>
            <Text style={styles.featureDescription}>{feature.description}</Text>
          </View>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingVertical: 24,
    paddingHorizontal: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#ffffff',
    marginBottom: 16,
    textAlign: 'center',
  },
  featuresGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 12,
  },
  featureCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderColor: 'rgba(255, 255, 255, 0.2)',
    borderWidth: 1,
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    width: '48%',
    minHeight: 100,
    justifyContent: 'center',
  },
  featureIcon: {
    fontSize: 24,
    marginBottom: 8,
  },
  featureTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#ffffff',
    marginBottom: 4,
    textAlign: 'center',
  },
  featureDescription: {
    fontSize: 12,
    color: '#d1d5db',
    textAlign: 'center',
    lineHeight: 16,
  },
}); 