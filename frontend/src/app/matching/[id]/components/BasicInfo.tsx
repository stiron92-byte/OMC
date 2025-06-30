import React from 'react';
import { Heart } from 'lucide-react';
import { MatchedProfile } from '../store/useMatchingStore';

interface BasicInfoProps {
  profile: MatchedProfile;
}

const BasicInfo: React.FC<BasicInfoProps> = ({ profile }) => {
  return (
    <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 shadow-xl border border-white/20 mb-4">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-3xl font-bold text-white">
          {profile.name}, {profile.age}
        </h1>
        <Heart className="w-8 h-8 text-pink-400" fill="currentColor" />
      </div>
      
      <div className="space-y-3">
        <div className="flex items-center space-x-3">
          <div className="w-2 h-2 bg-indigo-400 rounded-full"></div>
          <span className="text-gray-200"><strong className="text-white">거주지:</strong> {profile.location}</span>
        </div>
        <div className="flex items-center space-x-3">
          <div className="w-2 h-2 bg-indigo-400 rounded-full"></div>
          <span className="text-gray-200"><strong className="text-white">직업:</strong> {profile.job}</span>
        </div>
        <div className="flex items-center space-x-3">
          <div className="w-2 h-2 bg-indigo-400 rounded-full"></div>
          <span className="text-gray-200"><strong className="text-white">학력:</strong> {profile.education}</span>
        </div>
        <div className="flex items-center space-x-3">
          <div className="w-2 h-2 bg-indigo-400 rounded-full"></div>
          <span className="text-gray-200"><strong className="text-white">키:</strong> {profile.height}</span>
        </div>
      </div>
    </div>
  );
};

export default BasicInfo;