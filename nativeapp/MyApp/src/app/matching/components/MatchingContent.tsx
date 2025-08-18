// src/app/matching/components/MatchingContent.tsx
import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { FeatureList } from './FeatureList';
import { MatchingButton } from './MatchingButton';

interface MatchingContentProps {
  onMatching: () => void;
}

export const MatchingContent = ({ onMatching }: MatchingContentProps) => {
  return (
    <ScrollView 
      style={styles.container}
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
      bounces={true}
    >
      <View style={styles.content}>
        {/* Main Title */}
        <View style={styles.titleSection}>
          <View style={styles.iconContainer}>
            <LinearGradient
              colors={['#ec4899', '#8b5cf6', '#6366f1']}
              style={styles.iconGradient}
            >
              <Text style={styles.iconText}>🎯</Text>
            </LinearGradient>
          </View>
          
          <Text style={styles.mainTitle}>
            AI 매칭으로{'\n'}
            <Text style={styles.gradientText}>완벽한 상대</Text>를 찾아보세요
          </Text>
          
          <Text style={styles.subtitle}>
            당신의 이상형 조건과 성향을 바탕으로{'\n'}
            최적의 파트너를 추천해드려요
          </Text>
        </View>

        {/* Features */}
        <FeatureList />

        {/* Matching Button */}
        <MatchingButton onMatching={onMatching} />
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 10,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 40,
    position: 'relative',
    zIndex: 10,
  },
  titleSection: {
    alignItems: 'center',
    marginBottom: 48,
  },
  iconContainer: {
    width: 96,
    height: 96,
    borderRadius: 48,
    marginBottom: 24,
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
  mainTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#ffffff',
    textAlign: 'center',
    lineHeight: 42,
    marginBottom: 16,
  },
  gradientText: {
    color: '#ec4899',
  },
  subtitle: {
    fontSize: 18,
    color: '#d1d5db',
    textAlign: 'center',
    lineHeight: 26,
  },
}); 