import React from 'react';
import { MatchedProfile } from '../store/useMatchingStore';
import { UserType } from './MatchingSuccess';

interface LifestyleInfoProps {
  profile: MatchedProfile;
  userType?: UserType;
}

const LifestyleInfo: React.FC<LifestyleInfoProps> = ({ profile, userType = 'requester' }) => {
  const isBlurred = userType === 'requestee';
  
  return (
    <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 shadow-xl border border-white/20 mb-4 relative">
      <h3 className="text-lg font-semibold text-white mb-4">라이프스타일</h3>
      
      <div className={`grid grid-cols-2 gap-4 ${isBlurred ? 'blur-sm' : ''}`}>
        <div>
          <span className="text-sm text-gray-300">종교</span>
          <p className="font-medium text-white">{profile.religion}</p>
        </div>
        <div>
          <span className="text-sm text-gray-300">흡연</span>
          <p className="font-medium text-white">{profile.smoking}</p>
        </div>
        <div>
          <span className="text-sm text-gray-300">음주</span>
          <p className="font-medium text-white">{profile.drinking}</p>
        </div>
        <div>
          <span className="text-sm text-gray-300">취미</span>
          <p className="font-medium text-white">{profile.hobby}</p>
        </div>
      </div>
      
      {/* 피요청자일 때 표시되는 오버레이 */}
      {isBlurred && (
        <div className="absolute inset-0 bg-black/20 backdrop-blur-sm rounded-2xl flex items-center justify-center">
          <div className="text-center">
            <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-3">
              <span className="text-white text-xl">🔒</span>
            </div>
            <p className="text-white text-sm font-medium">
              상세 정보는<br />
              매칭 후 확인 가능합니다
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default LifestyleInfo;