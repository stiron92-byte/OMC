// src/app/(main)/page.tsx - 메인 페이지
'use client'
import React, { useEffect } from 'react';
import Header from '@/components/Header';
import TabBarNavigation from '@/components/TabBarNavigation';
import { MainHero } from './components/MainHero';
import { FeaturedContent } from './components/FeaturedContent';
import { QuickActions } from './components/QuickActions';
import { CameraModal } from './components/CameraModal';
import { BackgroundElements } from './components/BackgroundElements';
import { DocumentSubmissionBanner } from './components/DocumentSubmissionBanner';
import { useCameraModal } from './hooks/useCameraModal';
import { useImageUpload } from './hooks/useImageUpload';
import { useIsAuthenticated, useUser, useAuth } from '../login/store/AuthContext';

const LoveAppMain = () => {
  // �� 인증 상태 가져오기
  const isAuthenticated = useIsAuthenticated();
  const user = useUser();
  const { fetchUserInfo } = useAuth();

  // 사용자 정보 새로고침 (메인페이지 진입 시마다)
  useEffect(() => {
    const refreshUserInfo = async () => {
      if (isAuthenticated && user) {
        try {
          // TokenManager에서 userCode 가져오기
          const tokenManager = window.__tokenManager;
          const userCode = tokenManager?.getUserCode();
          
          if (userCode && typeof userCode === 'string') {
            console.log('🔄 메인페이지 진입 - 사용자 정보 새로고침 시작, userCode:', userCode);
            await fetchUserInfo(userCode);
            console.log('✅ 메인페이지 - 사용자 정보 새로고침 완료');
          } else {
            console.warn('⚠️ userCode를 찾을 수 없습니다');
          }
        } catch (error) {
          console.error('❌ 메인페이지 - 사용자 정보 새로고침 실패:', error);
          // 에러가 발생해도 페이지는 정상 표시
        }
      }
    };

    refreshUserInfo();
  }, [isAuthenticated, user, fetchUserInfo]);

  // 🎯 커스텀 훅 사용
  const { 
    showCameraModal, 
    handleCameraClick, 
    handleCloseModal 
  } = useCameraModal(isAuthenticated);
  
  const { 
    selectedImage, 
    handleFileSelect, 
    fileInputRef, 
    cameraInputRef 
  } = useImageUpload(user);

  return (
    <div className="min-h-screen bg-gradient-to-b from-indigo-900 via-purple-900 to-pink-900 text-white relative overflow-hidden">
      {/* Background Elements */}
      <BackgroundElements />

      {/* Header */}
      <Header />

      {/* Main Content */}
      <div className="flex-1 px-6 pb-32 relative z-10">
        <DocumentSubmissionBanner />

        {/* Main Hero Section */}
        <MainHero 
          isAuthenticated={isAuthenticated}
          user={user}
          selectedImage={selectedImage}
        />

        {/* Featured Content Cards */}
        <FeaturedContent />

        {/* Quick Actions */}
        <QuickActions 
          isAuthenticated={isAuthenticated}
          onCameraClick={handleCameraClick}
        />
      </div>

      {/* Camera Modal */}
      <CameraModal
        showModal={showCameraModal}
        onClose={handleCloseModal}
        fileInputRef={fileInputRef}
        cameraInputRef={cameraInputRef}
        onFileSelect={handleFileSelect}
      />

      {/* Bottom Navigation */}
      <TabBarNavigation />
    </div>
  );
};

export default LoveAppMain;