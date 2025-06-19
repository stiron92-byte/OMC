// src/app/(main)/components/CameraModal.tsx
'use client'
import React from 'react';
import { X, Camera as CameraIcon, Image } from 'lucide-react';

export const CameraModal = ({ 
  showModal, 
  onClose, 
  fileInputRef, 
  cameraInputRef, 
  onFileSelect 
}) => {
  if (!showModal) return null;

  const handleTakePhoto = () => {
    if (cameraInputRef.current) {
      cameraInputRef.current.click();
    }
    onClose();
  };

  const handleSelectFromGallery = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
    onClose();
  };

  return (
    <>
      {/* Modal */}
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-6">
        <div className="bg-white/10 backdrop-blur-md rounded-3xl p-6 border border-white/20 w-full max-w-sm">
          {/* 모달 헤더 */}
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-bold text-white">사진 선택</h3>
            <button
              onClick={onClose}
              className="w-8 h-8 bg-white/10 rounded-full flex items-center justify-center hover:bg-white/20 transition-all duration-200"
            >
              <X className="w-5 h-5 text-white" />
            </button>
          </div>

          {/* 선택 옵션들 */}
          <div className="space-y-4">
            <button
              onClick={handleTakePhoto}
              className="w-full bg-gradient-to-r from-blue-500 to-cyan-500 text-white py-4 rounded-2xl font-semibold flex items-center justify-center space-x-3 hover:shadow-lg transform hover:scale-[1.02] transition-all duration-200"
            >
              <CameraIcon className="w-6 h-6" />
              <span>카메라로 촬영</span>
            </button>

            <button
              onClick={handleSelectFromGallery}
              className="w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white py-4 rounded-2xl font-semibold flex items-center justify-center space-x-3 hover:shadow-lg transform hover:scale-[1.02] transition-all duration-200"
            >
              <Image className="w-6 h-6" />
              <span>앨범에서 선택</span>
            </button>

            <button
              onClick={onClose}
              className="w-full bg-gray-600/60 text-gray-300 py-4 rounded-2xl font-semibold hover:bg-gray-600/80 transition-all duration-200"
            >
              취소
            </button>
          </div>
        </div>
      </div>

      {/* 숨겨진 파일 입력 요소들 */}
      {/* 앨범에서 선택 */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={onFileSelect}
        className="hidden"
      />

      {/* 카메라로 촬영 (모바일에서 카메라 직접 열림) */}
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={onFileSelect}
        className="hidden"
      />
    </>
  );
};