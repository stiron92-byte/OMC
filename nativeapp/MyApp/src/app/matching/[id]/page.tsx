// src/app/matching/[id]/page.tsx - 매칭 결과
import React, { useState, useEffect } from 'react';
import { SafeAreaView, StatusBar, StyleSheet, Text, View } from 'react-native';
import { useRoute } from '@react-navigation/native';
import {
  useIsAuthenticated,
  useAuthLoading,
} from '../../../shared/contexts/AuthContext';

const MatchingResultScreen = () => {
  const route = useRoute();
  const isAuthenticated = useIsAuthenticated();
  const loading = useAuthLoading();
  const params = (route.params as any) || {};
  const matchingId = params.matchingId || 'unknown';

  // 애니메이션 메시지 상태
  const [messageIndex, setMessageIndex] = useState(0);
  const messages = [
    '회원님의 프로필을 분석하는중이에요',
    '분석된 프로필과 이상형을 기반으로 매칭하는 중이에요.',
    '열심히 분석중입니다.',
    '최대 2주안에 매칭해서 결과를 알려드릴게요!',
  ];

  // 메시지 순환 애니메이션
  useEffect(() => {
    const interval = setInterval(() => {
      setMessageIndex(prevIndex => (prevIndex + 1) % messages.length);
    }, 5000); // 5초마다 변경

    return () => clearInterval(interval);
  }, [messages.length]);

  // 🔄 로딩 상태 처리 (인증 확인)
  if (loading) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <StatusBar barStyle="light-content" backgroundColor="#1e1b4b" />
        <Text style={styles.loadingText}>인증 확인 중...</Text>
      </SafeAreaView>
    );
  }

  if (!isAuthenticated) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <StatusBar barStyle="light-content" backgroundColor="#1e1b4b" />
        <Text style={styles.loadingText}>로그인이 필요합니다</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#1e1b4b" />

      <View style={styles.content}>
        <Text style={styles.title}>⏳ 매칭 중</Text>
        <Text style={styles.subtitle}>최적의 상대를 찾고 있습니다</Text>

        <View style={styles.infoContainer}>
          <Text style={styles.infoText}>매칭 ID: {matchingId}</Text>
          <Text style={styles.description}>
            매칭이 진행 중입니다{'\n'} 최대 2주안에 매칭해서 결과를
            알려드릴게요!
          </Text>
        </View>

        {/* 매칭 중 상태 UI */}
        <View style={styles.resultCard}>
          <Text style={styles.cardTitle}>🔍 매칭 진행 중</Text>
          <Text style={styles.cardSubtitle}>분석 중...</Text>
          <Text style={styles.cardDescription}>{messages[messageIndex]}</Text>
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
  loadingContainer: {
    flex: 1,
    backgroundColor: '#1e1b4b',
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: 'white',
    fontSize: 18,
    fontWeight: '500',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#ffffff',
    textAlign: 'center',
    marginBottom: 16,
  },
  subtitle: {
    fontSize: 18,
    color: '#d1d5db',
    textAlign: 'center',
    marginBottom: 32,
  },
  infoContainer: {
    alignItems: 'center',
    marginBottom: 40,
  },
  infoText: {
    fontSize: 14,
    color: '#9ca3af',
    marginBottom: 12,
  },
  description: {
    fontSize: 16,
    color: '#d1d5db',
    textAlign: 'center',
    lineHeight: 24,
  },
  resultCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderColor: 'rgba(255, 255, 255, 0.2)',
    borderWidth: 1,
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
    width: '100%',
    maxWidth: 320,
  },
  cardTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#ec4899',
    marginBottom: 8,
  },
  cardSubtitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#ffffff',
    marginBottom: 12,
  },
  cardDescription: {
    fontSize: 16,
    color: '#d1d5db',
    textAlign: 'center',
    lineHeight: 22,
  },
});

export default MatchingResultScreen;
