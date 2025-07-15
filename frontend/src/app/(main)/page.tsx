// src/app/(main)/page.tsx - 메인 페이지
'use client'
import React from 'react';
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
import { useIsAuthenticated, useUser } from '../login/store/AuthContext';

const LoveAppMain = () => {
  // �� 인증 상태 가져오기
  const isAuthenticated = useIsAuthenticated();
  const user = useUser();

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