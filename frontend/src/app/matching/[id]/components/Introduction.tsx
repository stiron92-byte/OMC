import React from 'react';
import { UserType } from './MatchingSuccess';

interface IntroductionProps {
  introduction: string;
  userType?: UserType;
}

const Introduction: React.FC<IntroductionProps> = ({ introduction, userType = 'requester' }) => {
  const isBlurred = userType === 'requestee';
  
  return (
    <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 shadow-xl border border-white/20 mb-4 relative">
      <h3 className="text-lg font-semibold text-white mb-3">자기소개</h3>
      
      <p className={`text-gray-200 leading-relaxed ${isBlurred ? 'blur-sm' : ''}`}>
        {introduction}
      </p>
      
      {/* 피요청자일 때 표시되는 오버레이 */}
      {isBlurred && (
        <div className="absolute inset-0 bg-black/20 backdrop-blur-sm rounded-2xl flex items-center justify-center">
          <div className="text-center">
            <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-3">
              <span className="text-white text-xl">🔒</span>
            </div>
            <p className="text-white text-sm font-medium">
              자기소개는<br />
              매칭 후 확인 가능합니다
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default Introduction;