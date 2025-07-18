// src/app/settings/page.tsx - 리팩터링된 설정 페이지
'use client'
import React, { useState, useEffect } from 'react';
import Header from '@/components/Header';
import TabBarNavigation from '@/components/TabBarNavigation';
import { useProtectedRoute } from '@/app/login/hooks/useProtectedRoute';

// 컴포넌트 imports
import { BackgroundElements } from './comonents/BackgroundElements';
import { SettingsHeader } from './comonents/SettingsHeader';
import { SettingsSection } from './comonents/SettingsSection';
import { DangerZone } from './comonents/DangerZone';
import { AppInfo } from './comonents/AppInfo';

// 훅 import
import { useSettingsData } from './hook/useSettingsData';

const SettingsPage = () => {
  const [mounted, setMounted] = useState(false);
  
  // 🔒 보호된 라우트 적용
  const { shouldShowContent, loading: authLoading } = useProtectedRoute();
  
  // 설정 데이터 및 핸들러들
  const { settingSections, dangerZoneItems } = useSettingsData();

  useEffect(() => {
    setMounted(true);
  }, []);

  // 🔄 로딩 상태 처리
  if (!mounted || authLoading || !shouldShowContent) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900 flex items-center justify-center max-w-md mx-auto">
        <div className="text-white text-lg">
          {authLoading ? '인증 확인 중...' : '로딩 중...'}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900 flex flex-col max-w-md mx-auto relative overflow-hidden">
      {/* Background Elements */}
      <BackgroundElements />

      <Header />

      {/* Main Content */}
      <div className="flex-1 relative z-10 pb-24">
        <div className="px-6">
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
        </div>
      </div>

      <TabBarNavigation />
    </div>
  );
};

export default SettingsPage;
