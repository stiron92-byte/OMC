// src/app/matching/components/MatchingProgress.tsx
'use client'
import React from 'react';
import { Heart, Sparkles } from 'lucide-react';

export const MatchingProgress = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900 flex flex-col max-w-md mx-auto relative overflow-hidden">
      {/* Background Hearts */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <Heart className="absolute top-20 left-10 text-pink-400/30 w-8 h-8 animate-pulse" />
        <Heart className="absolute top-40 right-8 text-purple-400/40 w-6 h-6 animate-bounce" style={{animationDelay: '1s'}} />
        <Heart className="absolute bottom-40 right-12 text-indigo-400/25 w-5 h-5 animate-bounce" style={{animationDelay: '0.5s'}} />
      </div>

      {/* Matching Progress */}
      <div className="flex-1 flex flex-col items-center justify-center p-6 relative z-10">
        <div className="text-center">
          <div className="w-24 h-24 bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-500 rounded-full mx-auto flex items-center justify-center shadow-2xl mb-8 animate-spin">
            <Sparkles className="w-12 h-12 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-white mb-4">
            매칭 중...
          </h1>
          <p className="text-gray-300 text-lg mb-8">
            AI가 최적의 상대를<br />
            찾고 있습니다
          </p>

          <div className="w-full max-w-xs">
            <div className="w-full bg-white/20 rounded-full h-2 mb-4">
              <div className="bg-gradient-to-r from-pink-500 to-purple-500 h-2 rounded-full animate-pulse" style={{width: '70%'}}></div>
            </div>
            <p className="text-sm text-gray-400">잠시만 기다려주세요...</p>
          </div>
        </div>
      </div>
    </div>
  );
};