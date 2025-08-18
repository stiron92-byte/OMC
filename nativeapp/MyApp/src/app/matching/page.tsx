// src/app/matching/page.tsx - 매칭 메인
import React from 'react';
import {
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useAuth, useIsAuthenticated, useAuthLoading } from '../../shared/contexts/AuthContext';
import { MatchingContent } from './components/MatchingContent';
import { MatchingProgress } from './components/MatchingProgress';
import { BackgroundElements } from './components/BackgroundElements';
import { useMatching } from './hooks/useMatching';

const MatchingScreen = () => {
  const isAuthenticated = useIsAuthenticated();
  const loading = useAuthLoading();
  const { isMatching, handleMatching } = useMatching();

  // 🔄 로딩 상태 처리 (인증 확인만)
  if (loading) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <StatusBar barStyle="light-content" backgroundColor="#1e1b4b" />
        <Text style={styles.loadingText}>로딩 중...</Text>
      </SafeAreaView>
    );
  }

  // 로그인 체크 제거 - 비로그인 상태에서도 페이지 접근 가능

  if (isMatching) {
    return <MatchingProgress />;
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#1e1b4b" />
      <BackgroundElements />
      <MatchingContent onMatching={handleMatching} />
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
});

export default MatchingScreen; 