'use client'
import React, { useState, useEffect } from 'react';
import { Heart, Sparkles, Users, X } from 'lucide-react';
import { useRouter, useParams } from 'next/navigation';
import Header from '@/components/Header';

const MatchingResultPage = () => {
  const [showProfile, setShowProfile] = useState(false);
  const router = useRouter();
  const params = useParams();
  const matchId = params.id;

  // 매칭된 상대방 정보 (실제로는 API에서 matchId로 가져올 데이터)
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

  const handleProfileView = () => {
    setShowProfile(true);
  };

  const handleAccept = () => {
    console.log('매칭 수락!');
    // 채팅방으로 이동하거나 다른 액션
    router.push('/chat/' + matchId);
  };

  const handleReject = () => {
    // 매칭 페이지로 돌아가기
    router.push('/matching');
  };

  const handleBackToResult = () => {
    setShowProfile(false);
  };

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  // 프로필 상세 화면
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

  // 매칭 성공 결과 화면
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
          
          <button 
            onClick={() => router.push('/matching')}
            className="w-full bg-white/10 backdrop-blur-md border border-white/20 text-white py-3 rounded-2xl font-medium transition-all duration-200 hover:bg-white/20"
          >
            다른 매칭 찾기
          </button>
        </div>
      </div>
    </div>
  );
};

export default MatchingResultPage;