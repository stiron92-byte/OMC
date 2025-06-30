// src/app/matching/components/MatchingContent.tsx
'use client'
import React from 'react';
import { Target, Sparkles } from 'lucide-react';
import { FeatureList } from './FeatureList';
import { MatchingButton } from './MatchingButton';

interface MatchingContentProps {
  onMatching: () => void;
}

export const MatchingContent = ({ onMatching }: MatchingContentProps) => {
  return (
    <div className="flex-1 flex flex-col items-center justify-center p-6 relative z-10">
      {/* Main Title */}
      <div className="text-center mb-12">
        <div className="w-24 h-24 bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-500 rounded-full mx-auto flex items-center justify-center shadow-2xl mb-6 animate-pulse">
          <Target className="w-12 h-12 text-white" />
        </div>
        <h1 className="text-3xl font-bold text-white mb-4 leading-tight">
          AI 매칭으로<br />
          <span className="bg-gradient-to-r from-pink-400 to-purple-400 bg-clip-text text-transparent">
            완벽한 상대
          </span>를 찾아보세요
        </h1>
        <p className="text-gray-300 text-lg">
          당신의 이상형 조건과 성향을 바탕으로<br />
          최적의 파트너를 추천해드려요
        </p>
      </div>

      {/* Features */}
      <FeatureList />

      {/* Matching Button */}
      <MatchingButton onMatching={onMatching} />
    </div>
  );
};