import React from 'react';
import { MatchedProfile } from '../store/useMatchingStore';

interface LifestyleInfoProps {
  profile: MatchedProfile;
}

const LifestyleInfo: React.FC<LifestyleInfoProps> = ({ profile }) => {
  return (
    <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 shadow-xl border border-white/20 mb-4">
      <h3 className="text-lg font-semibold text-white mb-4">라이프스타일</h3>
      <div className="grid grid-cols-2 gap-4">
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
    </div>
  );
};

export default LifestyleInfo;