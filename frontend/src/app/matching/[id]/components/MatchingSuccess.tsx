import React, { useState } from 'react';
import { Sparkles, Heart, X, Check, MapPin, Briefcase, GraduationCap, User } from 'lucide-react';
import { MatchedProfile } from '../store/useMatchingStore';
import ProfileDetail from './ProfileDetail';

export type UserType = 'requester' | 'requestee';

interface MatchingSuccessProps {
  matchedProfile: MatchedProfile;
  onAccept: () => void;
  onReject: () => void;
  userType?: UserType;
}

const MatchingSuccess: React.FC<MatchingSuccessProps> = ({ 
  matchedProfile, 
  onAccept, 
  onReject,
  userType = 'requester'
}) => {
  const [isAccepted, setIsAccepted] = useState(false);
  
  const handleAccept = () => {
    setIsAccepted(true);
    onAccept();
  };

  const handleReject = () => {
    onReject();
  };

  // 수락 후 상세 정보 보여주기
  if (isAccepted) {
    return (
      <ProfileDetail 
        profile={matchedProfile}
        onAccept={onAccept}
        onReject={onReject}
        showActions={false}
        userType={userType}
      />
    );
  }

  return (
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
          만나보세요
        </p>
      </div>

      {/* 매칭된 사람의 간단한 정보 */}
      <div className="w-full max-w-sm bg-white/10 backdrop-blur-md rounded-2xl p-6 shadow-xl border border-white/20 mb-8">
        {/* 프로필 사진 */}
        <div className="text-center mb-6">
          <div className="relative w-32 h-32 mx-auto mb-4">
            <img 
              src={matchedProfile.images[0] || '/img/default-profile.png'} 
              alt={matchedProfile.name}
              className="w-full h-full rounded-full object-cover border-4 border-white/20"
            />
            <div className="absolute -top-2 -right-2 w-8 h-8 bg-gradient-to-r from-pink-500 to-purple-500 rounded-full flex items-center justify-center text-white text-sm font-bold">
              {matchedProfile.compatibility}%
            </div>
          </div>
          
          {/* 이름과 나이 */}
          <h2 className="text-2xl font-bold text-white mb-2">
            {matchedProfile.name}, {matchedProfile.age}
          </h2>
        </div>

        {/* 기본 정보 */}
        <div className="space-y-3 mb-6">
          <div className="flex items-center space-x-3">
            <MapPin className="w-4 h-4 text-indigo-400" />
            <span className="text-gray-200 text-sm">{matchedProfile.location}</span>
          </div>
          <div className="flex items-center space-x-3">
            <Briefcase className="w-4 h-4 text-indigo-400" />
            <span className="text-gray-200 text-sm">{matchedProfile.job}</span>
          </div>
          <div className="flex items-center space-x-3">
            <GraduationCap className="w-4 h-4 text-indigo-400" />
            <span className="text-gray-200 text-sm">{matchedProfile.education}</span>
          </div>
          <div className="flex items-center space-x-3">
            <User className="w-4 h-4 text-indigo-400" />
            <span className="text-gray-200 text-sm">{matchedProfile.height}</span>
          </div>
        </div>

        {/* 호감도 표시 */}
        <div className="text-center mb-6">
          <div className="flex justify-center items-center space-x-1 mb-2">
            {[1, 2, 3, 4, 5].map((star) => (
              <Heart 
                key={star} 
                className={`w-4 h-4 ${
                  star <= Math.floor(matchedProfile.compatibility / 20) 
                    ? 'text-pink-400' 
                    : 'text-gray-500'
                }`}
                fill="currentColor"
              />
            ))}
          </div>
          <p className="text-gray-300 text-sm">
            당신과 {matchedProfile.compatibility}% 일치합니다
          </p>
        </div>
      </div>

      {/* 수락/거절 버튼 */}
      <div className="w-full max-w-sm space-y-3">
        <button 
          onClick={handleAccept}
          className="w-full bg-gradient-to-r from-pink-600 to-purple-600 text-white py-4 rounded-2xl font-semibold text-lg shadow-xl hover:shadow-2xl transform hover:scale-[1.02] transition-all duration-200 flex items-center justify-center space-x-2"
        >
          <Check className="w-5 h-5" />
          <span>수락하기</span>
        </button>
        
        <button 
          onClick={handleReject}
          className="w-full bg-white/10 backdrop-blur-md border border-white/20 text-white py-4 rounded-2xl font-semibold text-lg shadow-xl hover:shadow-2xl transform hover:scale-[1.02] transition-all duration-200 flex items-center justify-center space-x-2 hover:bg-white/20"
        >
          <X className="w-5 h-5" />
          <span>거절하기</span>
        </button>
      </div>
    </div>
  );
};

export default MatchingSuccess;