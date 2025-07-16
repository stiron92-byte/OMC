'use client'
import React, { useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useUser } from '@/app/login/store/AuthContext';
import MatchingSuccess from './MatchingSuccess';
import { UserType } from './MatchingSuccess';
import BackgroundElements from './BackgroundElements';
import { useMatchingResult } from '../hooks/useMatchingResult';

const MatchingResultContent = () => {
  const router = useRouter();
  const params = useParams();
  const matchId = params.id as string;
  
  // 사용자 정보 가져오기
  const user = useUser();
  
  // user.id가 'test11'인 경우 피요청자로 설정, 그 외에는 요청자
  const userType: UserType = user?.id === 'test11' ? 'requestee' : 'requester';

  const {
    matchedProfile,
    handleAccept,
    handleReject
  } = useMatchingResult(router, matchId);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  // 개발 환경에서만 보이는 테스트 버튼
  const isDevelopment = process.env.NODE_ENV === 'development';
  
  const switchUserType = (type: UserType) => {
    const newUrl = `/matching/${matchId}?type=${type}`;
    router.push(newUrl);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900 flex flex-col max-w-md mx-auto relative overflow-hidden">
      <BackgroundElements />
      
      {/* 개발 환경 테스트 정보 */}
      {isDevelopment && (
        <div className="absolute top-4 right-4 z-50 flex flex-col space-y-2">
          <div className="bg-black/50 backdrop-blur-sm rounded-lg p-3 text-white text-xs">
            <div>사용자 ID: {user?.id || 'null'}</div>
            <div>사용자 타입: {userType}</div>
          </div>
          <div className="flex space-x-2">
            <button
              onClick={() => switchUserType('requester')}
              className={`px-3 py-1 rounded-full text-xs font-medium transition-all ${
                userType === 'requester' 
                  ? 'bg-green-500 text-white' 
                  : 'bg-white/20 text-white hover:bg-white/30'
              }`}
            >
              요청자
            </button>
            <button
              onClick={() => switchUserType('requestee')}
              className={`px-3 py-1 rounded-full text-xs font-medium transition-all ${
                userType === 'requestee' 
                  ? 'bg-orange-500 text-white' 
                  : 'bg-white/20 text-white hover:bg-white/30'
              }`}
            >
              피요청자
            </button>
          </div>
        </div>
      )}
      
      <MatchingSuccess 
        matchedProfile={matchedProfile}
        onAccept={handleAccept}
        onReject={handleReject}
        userType={userType}
      />
    </div>
  );
};

export default MatchingResultContent;