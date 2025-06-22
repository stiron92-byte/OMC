// src/app/(main)/hooks/useImageUpload.ts
'use client'
import { useState, useRef } from 'react';

export const useImageUpload = (user) => {
  const [selectedImage, setSelectedImage] = useState(null);
  const fileInputRef = useRef(null);
  const cameraInputRef = useRef(null);

  // 파일 선택 처리
  const handleFileSelect = (event) => {
    const file = event.target.files[0];
    if (file) {
      console.log('📸 이미지 선택됨:', {
        fileName: file.name,
        fileSize: file.size,
        user: user?.name || '익명'
      });

      const reader = new FileReader();
      reader.onload = (e) => {
        setSelectedImage(e.target.result);
        console.log('✅ 이미지 로드 완료');
        alert(`${user?.nickname || user?.name || '사용자'}님의 이미지가 선택되었습니다!`);
      };
      reader.readAsDataURL(file);
    }
  };

  return {
    selectedImage,
    handleFileSelect,
    fileInputRef,
    cameraInputRef
  };
};