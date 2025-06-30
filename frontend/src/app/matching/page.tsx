// src/app/matching/page.tsx - 매칭 메인
'use client'
import React from 'react';
import Header from '@/components/Header';
import TabBarNavigation from '@/components/TabBarNavigation';
import { MatchingContent } from './components/MatchingContent';
import { MatchingProgress } from './components/MatchingProgress';
import { BackgroundElements } from './components/BackgroundElements';
import { useMatching } from './hooks/useMatching';

const MatchingPage = () => {
  const { isMatching, handleMatching } = useMatching();

  if (isMatching) {
    return <MatchingProgress />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900 flex flex-col max-w-md mx-auto relative overflow-hidden">
      <BackgroundElements />

      <Header />

      <MatchingContent onMatching={handleMatching} />

      <TabBarNavigation />
    </div>
  );
};

export default MatchingPage;