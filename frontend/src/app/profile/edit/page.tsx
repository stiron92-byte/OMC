// src/app/profile/edit/page.tsx - 프로필 편집 페이지
'use client'
import React, { useState, useEffect } from 'react';
import Header from '@/components/Header';
import TabBarNavigation from '@/components/TabBarNavigation';
import { ProfileEditForm } from './components/ProfileEditForm';
import { BackgroundElements } from './components/BackgroundElements';
import { useProtectedRoute } from '@/app/login/hooks/useProtectedRoute';
import { useProfileEdit } from './hooks/useProfileEdit';

const ProfileEditPage = () => {
  const [mounted, setMounted] = useState(false);
  
  // 🔒 보호된 라우트 적용
  const { shouldShowContent, loading: authLoading } = useProtectedRoute();
  
  // 프로필 편집 데이터 및 함수들
  const { 
    profileData, 
    masterData, 
    loading, 
    error, 
    updateProfile 
  } = useProfileEdit();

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

  // 데이터 로딩 중
  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900 flex flex-col max-w-md mx-auto relative overflow-hidden">
        <BackgroundElements />
        <Header />
        
        <div className="flex-1 flex items-center justify-center">
          <div className="text-white text-lg">프로필 정보 로딩 중...</div>
        </div>
        
        <TabBarNavigation />
      </div>
    );
  }

  // 에러 상태
  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900 flex flex-col max-w-md mx-auto relative overflow-hidden">
        <BackgroundElements />
        <Header />
        
        <div className="flex-1 flex items-center justify-center px-6">
          <div className="bg-red-500/10 backdrop-blur-md rounded-3xl p-6 border border-red-400/20 text-center">
            <h2 className="text-white font-bold text-lg mb-2">데이터 로딩 실패</h2>
            <p className="text-white/80 text-sm">{error}</p>
          </div>
        </div>
        
        <TabBarNavigation />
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
        <div className="px-6 py-6">
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-white mb-2">프로필 편집</h1>
            <p className="text-white/70 text-sm">정보를 수정하여 더 나은 매칭을 받아보세요</p>
          </div>

          <ProfileEditForm
            profileData={profileData}
            masterData={masterData}
            onSave={updateProfile}
          />
        </div>
      </div>

      <TabBarNavigation />
    </div>
  );
};

export default ProfileEditPage;
