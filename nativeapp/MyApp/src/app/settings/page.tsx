// src/app/settings/page.tsx - 설정 페이지
import React, { useState, useEffect } from 'react';
import {
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Text,
  ScrollView,
} from 'react-native';
import {
  useIsAuthenticated,
  useAuthLoading,
} from '../../shared/contexts/AuthContext';

// 컴포넌트 imports
import { BackgroundElements } from './components/BackgroundElements';
import { SettingsHeader } from './components/SettingsHeader';
import { SettingsSection } from './components/SettingsSection';
import { DangerZone } from './components/DangerZone';
import { AppInfo } from './components/AppInfo';

// 훅 import
import { useSettingsDataNew } from './hooks/useSettingsDataNew';

const SettingsScreen = () => {
  const [mounted, setMounted] = useState(false);
  const isAuthenticated = useIsAuthenticated();
  const loading = useAuthLoading();

  // 설정 데이터 및 핸들러들
  const { settingSections, dangerZoneItems } = useSettingsDataNew();

  useEffect(() => {
    setMounted(true);
  }, []);

  // 🔄 로딩 상태 처리
  if (!mounted || loading || !isAuthenticated) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <StatusBar barStyle="light-content" backgroundColor="#1e1b4b" />
        <Text style={styles.loadingText}>
          {loading ? '인증 확인 중...' : '로딩 중...'}
        </Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#1e1b4b" />

      {/* Background Elements */}
      <BackgroundElements />

      {/* Main Content */}
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* 페이지 헤더 */}
        <SettingsHeader />

        {/* 설정 섹션들 */}
        {settingSections.map((section, index) => (
          <SettingsSection
            key={index}
            title={section.title}
            items={section.items}
          />
        ))}

        {/* 위험 구역 */}
        <DangerZone items={dangerZoneItems} />

        {/* 앱 정보 */}
        <AppInfo />
      </ScrollView>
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
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingBottom: 100,
  },
});

export default SettingsScreen;
