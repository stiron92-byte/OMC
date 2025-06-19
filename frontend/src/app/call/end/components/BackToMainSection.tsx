// src/app/call/end/components/BackToMainSection.tsx
'use client'
import React from 'react';

interface BackToMainSectionProps {
  onBackToMain: () => void;
}

export const BackToMainSection = ({ onBackToMain }: BackToMainSectionProps) => {
  return (
    <div className="text-center text-gray-400 text-sm animate-slide-up">
      <p>다른 사람과 새로운 통화를 원하시면</p>
      <button 
        onClick={onBackToMain}
        className="text-pink-400 font-semibold hover:text-pink-300 transition-colors duration-200"
      >
        88통화 메인으로 돌아가기
      </button>
    </div>
  );
};