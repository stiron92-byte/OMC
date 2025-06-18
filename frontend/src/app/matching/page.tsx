'use client'
import React, { useState, useEffect } from 'react';
import { Heart, Sparkles, Users, Zap, Target, X } from 'lucide-react';
import {  Play, Home, Phone, Bell, User, Camera, MessageCircle, Menu, Volume2 } from 'lucide-react';
import Header from '@/components/Header';
import TabBarNavigation from '@/components/TabBarNavigation';

const MatchingPage = () => {
  const [isMatching, setIsMatching] = useState(false);
  const [showResult, setShowResult] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
//testtestststs 
//ㅇㅇㅇㅇ
  const tabItems = [
    { id: 'home', icon: Home, label: '홈', path: '/' },
    { id: 'matching', icon: Users, label: '1:1매칭', path: '/matching' },
    { id: 'call', icon: Phone, label: '88통화', path: '/call' },
    { id: 'notification', icon: Bell, label: '알림', path: '/notification' },
    { id: 'login', icon: User, label: '로그인', path: '/login' },
  ];

  // 매칭된 상대방 정보
  const matchedProfile = {
    name: '지현',
    age: 28,
    location: '서울 강남구',
    job: '마케터',
    education: '연세대학교',
    height: '165cm',
    religion: '무교',
    smoking: '비흡연',
    drinking: '가끔',
    hobby: '여행, 요리, 영화감상',
    introduction: '긍정적이고 활발한 성격으로 새로운 사람들과의 만남을 즐깁니다. 여행을 통해 다양한 문화를 경험하는 것을 좋아하고, 맛있는 음식을 만드는 것도 취미 중 하나예요!',
    images: ['https://images.unsplash.com/photo-1475823678248-624fc6f85785?q=80&w=2940&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D?w=400'],
    compatibility: 98
  };

  const handleMatching = () => {
    setIsMatching(true);
    
    // 3초 후 매칭 완료
    setTimeout(() => {
      setIsMatching(false);
      setShowResult(true);
    }, 3000);
  };

  const handleProfileView = () => {
    console.log('프로필 확인하기 버튼 클릭됨');
    setShowProfile(true);
  };

  const handleAccept = () => {
    console.log('매칭 수락!');
  };

  const handleReject = () => {
    // 홈으로 돌아가기 (상태 초기화)
    setShowResult(false);
    setShowProfile(false);
  };

  const resetMatching = () => {
    setShowResult(false);
  };

  useEffect(() => {
    window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
  }, []);

  // 프로필 확인 화면
  if (showProfile) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900 flex flex-col max-w-md mx-auto relative overflow-hidden">
        {/* Header */}
        <Header />

        {/* Profile Content */}
        <div className="flex-1 p-6 relative z-10 pb-24">
          {/* Profile Image */}
          <div className="relative mb-6">
            <img
              src={matchedProfile.images[0]}
              alt={matchedProfile.name}
              className="w-full h-80 object-cover rounded-3xl shadow-xl"
            />
            {/* Compatibility Badge */}
            <div className="absolute top-4 right-4 bg-black/60 backdrop-blur-md rounded-full px-4 py-2 flex items-center space-x-1 border border-white/20">
              <Sparkles className="w-4 h-4 text-yellow-400" />
              <span className="text-sm font-bold text-white">{matchedProfile.compatibility}% 일치</span>
            </div>
          </div>

          {/* Basic Info */}
          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 shadow-xl border border-white/20 mb-4">
            <div className="flex items-center justify-between mb-4">
              <h1 className="text-3xl font-bold text-white">
                {matchedProfile.name}, {matchedProfile.age}
              </h1>
              <Heart className="w-8 h-8 text-pink-400" fill="currentColor" />
            </div>
            
            <div className="space-y-3">
              <div className="flex items-center space-x-3">
                <div className="w-2 h-2 bg-indigo-400 rounded-full"></div>
                <span className="text-gray-200"><strong className="text-white">거주지:</strong> {matchedProfile.location}</span>
              </div>
              <div className="flex items-center space-x-3">
                <div className="w-2 h-2 bg-indigo-400 rounded-full"></div>
                <span className="text-gray-200"><strong className="text-white">직업:</strong> {matchedProfile.job}</span>
              </div>
              <div className="flex items-center space-x-3">
                <div className="w-2 h-2 bg-indigo-400 rounded-full"></div>
                <span className="text-gray-200"><strong className="text-white">학력:</strong> {matchedProfile.education}</span>
              </div>
              <div className="flex items-center space-x-3">
                <div className="w-2 h-2 bg-indigo-400 rounded-full"></div>
                <span className="text-gray-200"><strong className="text-white">키:</strong> {matchedProfile.height}</span>
              </div>
            </div>
          </div>

          {/* Lifestyle Info */}
          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 shadow-xl border border-white/20 mb-4">
            <h3 className="text-lg font-semibold text-white mb-4">라이프스타일</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <span className="text-sm text-gray-300">종교</span>
                <p className="font-medium text-white">{matchedProfile.religion}</p>
              </div>
              <div>
                <span className="text-sm text-gray-300">흡연</span>
                <p className="font-medium text-white">{matchedProfile.smoking}</p>
              </div>
              <div>
                <span className="text-sm text-gray-300">음주</span>
                <p className="font-medium text-white">{matchedProfile.drinking}</p>
              </div>
              <div>
                <span className="text-sm text-gray-300">취미</span>
                <p className="font-medium text-white">{matchedProfile.hobby}</p>
              </div>
            </div>
          </div>

          {/* Introduction */}
          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 shadow-xl border border-white/20 mb-4">
            <h3 className="text-lg font-semibold text-white mb-3">자기소개</h3>
            <p className="text-gray-200 leading-relaxed">{matchedProfile.introduction}</p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="fixed bottom-0 left-0 right-0 bg-black/40 backdrop-blur-md border-t border-white/20 p-4 z-50">
          <div className="max-w-md mx-auto flex space-x-4">
            <button
              onClick={handleReject}
              className="flex-1 bg-gray-700/80 hover:bg-gray-600/80 text-white py-4 rounded-2xl font-semibold transition-all duration-200 flex items-center justify-center space-x-2 backdrop-blur-sm border border-gray-600/50"
            >
              <X className="w-5 h-5" />
              <span>거절</span>
            </button>
            <button
              onClick={handleAccept}
              className="flex-1 bg-gradient-to-r from-pink-600 to-purple-600 hover:from-pink-700 hover:to-purple-700 text-white py-4 rounded-2xl font-semibold transition-all duration-200 flex items-center justify-center space-x-2 shadow-lg"
            >
              <Heart className="w-5 h-5" fill="currentColor" />
              <span>수락</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (showResult) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900 flex flex-col max-w-md mx-auto relative overflow-hidden">
        {/* Background Hearts */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <Heart className="absolute top-20 left-10 text-pink-400/30 w-8 h-8 animate-pulse" />
          <Heart className="absolute top-40 right-8 text-purple-400/40 w-6 h-6 animate-bounce" style={{animationDelay: '1s'}} />
          <Heart className="absolute bottom-40 right-12 text-indigo-400/25 w-5 h-5 animate-bounce" style={{animationDelay: '0.5s'}} />
        </div>

        {/* Header */}
        <Header />

        {/* Success Result */}
        <div className="flex-1 flex flex-col items-center justify-center p-6 relative z-10">
          <div className="text-center mb-8">
            <div className="w-24 h-24 bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-500 rounded-full mx-auto flex items-center justify-center shadow-2xl mb-6 animate-pulse">
              <Sparkles className="w-12 h-12 text-white" />
            </div>
            <h1 className="text-3xl font-bold text-white mb-4">
              매칭 성공! 🎉
            </h1>
            <p className="text-gray-300 text-lg mb-6">
              AI가 찾은 완벽한 상대를<br />
              확인해보세요
            </p>
          </div>

          <div className="w-full max-w-sm bg-white/10 backdrop-blur-md rounded-2xl p-6 shadow-xl border border-white/20 mb-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-full mx-auto mb-4 flex items-center justify-center">
                <Users className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-lg font-semibold text-white mb-2">새로운 매칭</h3>
              <p className="text-gray-300 text-sm mb-4">
                당신과 98% 일치하는<br />
                상대를 찾았습니다
              </p>
              <div className="flex justify-center space-x-2 mb-4">
                {[1, 2, 3, 4, 5].map((star) => (
                  <div key={star} className="w-2 h-2 bg-pink-400 rounded-full"></div>
                ))}
              </div>
            </div>
          </div>

          <div className="w-full max-w-sm space-y-3">
            <button 
              onClick={handleProfileView}
              className="w-full bg-gradient-to-r from-pink-600 to-purple-600 text-white py-4 rounded-2xl font-semibold text-lg shadow-xl hover:shadow-2xl transform hover:scale-[1.02] transition-all duration-200"
            >
              프로필 확인하기
            </button>
          </div>
        </div>
      </div>
    );
  }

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