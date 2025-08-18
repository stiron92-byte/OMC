// src/app/main/hooks/useImageUpload.ts
import { useState } from 'react';

export const useImageUpload = (user: any) => {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  const handleFileSelect = (imageUri: string) => {
    console.log('📷 이미지 선택됨:', imageUri);
    setSelectedImage(imageUri);
    
    // TODO: 실제 서버 업로드 로직 구현
    // uploadImageToServer(imageUri, user?.userCode);
  };

  return {
    selectedImage,
    handleFileSelect,
  };
}; 