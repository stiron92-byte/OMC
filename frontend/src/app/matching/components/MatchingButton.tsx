// src/app/matching/components/MatchingButton.tsx
'use client'
import React from 'react';
import { Sparkles } from 'lucide-react';

interface MatchingButtonProps {
  onMatching: () => void;
}

export const MatchingButton = ({ onMatching }: MatchingButtonProps) => {
  return (
    <div className="w-full max-w-sm mb-20">
      <button
        onClick={onMatching}
        className="w-full bg-gradient-to-r from-pink-600 to-purple-600 text-white py-5 rounded-2xl font-bold text-xl shadow-xl hover:shadow-2xl transform hover:scale-[1.02] transition-all duration-200 flex items-center justify-center space-x-3"
      >
        <Sparkles className="w-6 h-6" />
        <span>매칭 시작하기</span>
      </button>
    </div>
  );
};