// src/app/(main)/hooks/useCameraModal.ts
'use client'
import { useState } from 'react';

export const useCameraModal = (isAuthenticated) => {
  const [showCameraModal, setShowCameraModal] = useState(false);

  const handleCameraClick = () => {
    console.log('📷 카메라 버튼 클릭 - 로그인 상태:', isAuthenticated);
    setShowCameraModal(true);
  };

  const handleCloseModal = () => {
    setShowCameraModal(false);
  };

  return {
    showCameraModal,
    handleCameraClick,
    handleCloseModal
  };
};