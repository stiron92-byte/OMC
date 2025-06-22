// src/app/mypage/hooks/useHeartModal.ts
'use client'
import { useState } from 'react';

export const useHeartModal = () => {
  const [showHeartDetails, setShowHeartDetails] = useState(false);

  const handleShowHeartDetails = () => {
    setShowHeartDetails(true);
  };

  const handleCloseHeartDetails = () => {
    setShowHeartDetails(false);
  };

  return {
    showHeartDetails,
    handleShowHeartDetails,
    handleCloseHeartDetails
  };
};