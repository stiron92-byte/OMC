// src/app/signup/matchingtest/components/TestStartScreen.tsx
import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, SafeAreaView, StatusBar } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';

interface Feature {
  icon: string;
  title: string;
  description: string;
  bgColors: string[];
}

const features: Feature[] = [
  {
    icon: '⚡',
    title: "정확한 매칭 분석",
    description: "당신의 연애 스타일과 선호도를 정확히 파악하여 가장 적합한 상대를 찾아드립니다",
    bgColors: ['#EC4899', '#8B5CF6']
  },
  {
    icon: '✅',
    title: "심리학 기반 분석",
    description: "연애 심리학을 기반으로 한 과학적인 질문들로 당신의 진짜 성향을 분석합니다",
    bgColors: ['#8B5CF6', '#3B82F6']
  },
  {
    icon: '⏰',
    title: "빠른 완료",
    description: "단 5개의 질문으로 2분 만에 완료할 수 있는 간단하고 효과적인 테스트입니다",
    bgColors: ['#3B82F6', '#EC4899']
  }
];

interface TestStartScreenProps {
  onStart: () => void;
}

export const TestStartScreen = ({ onStart }: TestStartScreenProps) => {
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#1e1b4b" />
      <LinearGradient
        colors={['#1e1b4b', '#581c87', '#be185d']}
        style={styles.gradient}
        start={{x: 0, y: 0}}
        end={{x: 1, y: 1}}
      >
        <ScrollView 
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Main Title */}
          <View style={styles.titleContainer}>
            <View style={styles.iconContainer}>
              <LinearGradient
                colors={['#EC4899', '#8B5CF6', '#3B82F6']}
                style={styles.iconGradient}
              >
                <Text style={styles.iconText}>💡</Text>
              </LinearGradient>
            </View>
            <Text style={styles.title}>
              AI 매칭을 위한{'\n'}
              <Text style={styles.titleHighlight}>성향 분석</Text>
            </Text>
            <Text style={styles.subtitle}>
              최적의 연애 상대 매칭을 위해{'\n'}
              간단한 Q&A를 진행합니다
            </Text>
          </View>

          {/* Features */}
          <View style={styles.featuresContainer}>
            {features.map((feature, index) => (
              <View key={index} style={styles.featureCard}>
                <View style={styles.featureContent}>
                  <LinearGradient
                    colors={feature.bgColors}
                    style={styles.featureIcon}
                  >
                    <Text style={styles.featureIconText}>{feature.icon}</Text>
                  </LinearGradient>
                  <View style={styles.featureTextContainer}>
                    <Text style={styles.featureTitle}>{feature.title}</Text>
                    <Text style={styles.featureDescription}>{feature.description}</Text>
                  </View>
                </View>
              </View>
            ))}
          </View>

          {/* Start Button */}
          <View style={styles.buttonContainer}>
            <TouchableOpacity onPress={onStart} style={styles.startButton}>
              <LinearGradient
                colors={['#EC4899', '#8B5CF6']}
                style={styles.buttonGradient}
              >
                <Text style={styles.buttonIcon}>🚀</Text>
                <Text style={styles.buttonText}>테스트 시작하기</Text>
              </LinearGradient>
            </TouchableOpacity>
            <Text style={styles.timeInfo}>
              소요시간: 약 2분 • 총 5개 질문
            </Text>
          </View>
        </ScrollView>
      </LinearGradient>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1e1b4b',
  },
  gradient: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 24,
    paddingTop: 64,
  },
  titleContainer: {
    alignItems: 'center',
    marginBottom: 48,
  },
  iconContainer: {
    marginBottom: 24,
  },
  iconGradient: {
    width: 96,
    height: 96,
    borderRadius: 48,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 8,
  },
  iconText: {
    fontSize: 48,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: 'white',
    textAlign: 'center',
    marginBottom: 16,
    lineHeight: 40,
  },
  titleHighlight: {
    color: '#F472B6',
  },
  subtitle: {
    fontSize: 18,
    color: '#D1D5DB',
    textAlign: 'center',
    lineHeight: 24,
  },
  featuresContainer: {
    marginBottom: 48,
  },
  featureCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  featureContent: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  featureIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  featureIconText: {
    fontSize: 20,
  },
  featureTextContainer: {
    flex: 1,
  },
  featureTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: 'white',
    marginBottom: 4,
  },
  featureDescription: {
    fontSize: 14,
    color: '#D1D5DB',
    lineHeight: 20,
  },
  buttonContainer: {
    alignItems: 'center',
  },
  startButton: {
    width: '100%',
    marginBottom: 12,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  buttonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 20,
    borderRadius: 16,
  },
  buttonIcon: {
    fontSize: 24,
    marginRight: 12,
  },
  buttonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
  timeInfo: {
    fontSize: 14,
    color: '#9CA3AF',
    textAlign: 'center',
  },
}); 