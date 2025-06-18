'use client'
import React, { useState, useEffect } from 'react';
import { Heart, Sparkles, Users, Zap, Target } from 'lucide-react';
import { Home, Phone, Bell, User } from 'lucide-react';
import { useRouter } from 'next/navigation';
import Header from '@/components/Header';
import TabBarNavigation from '@/components/TabBarNavigation';

const MatchingPage = () => {
  const [isMatching, setIsMatching] = useState(false);
  const router = useRouter();

  const tabItems = [
    { id: 'home', icon: Home, label: '홈', path: '/' },
    { id: 'matching', icon: Users, label: '1:1매칭', path: '/matching' },
    { id: 'call', icon: Phone, label: '88통화', path: '/call' },
    { id: 'notification', icon: Bell, label: '알림', path: '/notification' },
    { id: 'login', icon: User, label: '로그인', path: '/login' },
  ];

  const handleMatching = () => {
    setIsMatching(true);
    
    // 3초 후 매칭 완료 후 결과 페이지로 이동
    setTimeout(() => {
      setIsMatching(false);
      // 실제로는 서버에서 받은 매칭 ID를 사용
      const matchId = 'match_' + Date.now();
      router.push(`/matching/${matchId}`);
    }, 3000);
  };

  useEffect(() => {
    window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
  }, []);

  if (isMatching) {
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
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900 flex flex-col max-w-md mx-auto relative overflow-hidden">
      {/* Background Hearts */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <Heart className="absolute top-20 left-10 text-pink-400/30 w-8 h-8 animate-pulse" />
        <Heart className="absolute top-40 right-8 text-purple-400/40 w-6 h-6 animate-bounce" style={{animationDelay: '1s'}} />
        <Heart className="absolute top-60 left-6 text-indigo-400/20 w-4 h-4 animate-pulse" style={{animationDelay: '2s'}} />
        <Heart className="absolute bottom-40 right-12 text-pink-400/25 w-5 h-5 animate-bounce" style={{animationDelay: '0.5s'}} />
        <Heart className="absolute bottom-60 left-12 text-purple-400/30 w-7 h-7 animate-pulse" style={{animationDelay: '1.5s'}} />
      </div>

      {/* Header */}
      <Header />

      {/* Main Content */}
      <div className="flex-1 flex flex-col items-center justify-center p-6 relative z-10">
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
        <div className="w-full max-w-sm space-y-4 mb-12">
          {[
            { icon: Sparkles, title: 'AI 알고리즘', desc: '정교한 분석으로 높은 매칭율' },
            { icon: Target, title: '맞춤 추천', desc: '당신만을 위한 개인화된 매칭' },
            { icon: Zap, title: '빠른 매칭', desc: '실시간으로 최적의 상대 찾기' }
          ].map((feature, index) => (
            <div key={index} className="bg-white/10 backdrop-blur-md rounded-2xl p-4 shadow-xl border border-white/20 flex items-center space-x-4">
              <div className="w-12 h-12 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-xl flex items-center justify-center">
                <feature.icon className="w-6 h-6 text-white" />
              </div>
              <div>
                <h3 className="font-semibold text-white">{feature.title}</h3>
                <p className="text-sm text-gray-300">{feature.desc}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Matching Button */}
        <div className="w-full max-w-sm mb-20">
          <button
            onClick={handleMatching}
            className="w-full bg-gradient-to-r from-pink-600 to-purple-600 text-white py-5 rounded-2xl font-bold text-xl shadow-xl hover:shadow-2xl transform hover:scale-[1.02] transition-all duration-200 flex items-center justify-center space-x-3"
          >
            <Sparkles className="w-6 h-6" />
            <span>매칭 시작하기</span>
          </button>
        </div>
        <TabBarNavigation tabItems={tabItems} />
      </div>
    </div>
  );
};

export default MatchingPage;