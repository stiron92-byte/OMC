import React from 'react';
import { Sparkles, Users } from 'lucide-react';

interface MatchingSuccessProps {
  onProfileView: () => void;
}

const MatchingSuccess: React.FC<MatchingSuccessProps> = ({ onProfileView }) => {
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
          onClick={onProfileView}
          className="w-full bg-gradient-to-r from-pink-600 to-purple-600 text-white py-4 rounded-2xl font-semibold text-lg shadow-xl hover:shadow-2xl transform hover:scale-[1.02] transition-all duration-200"
        >
          프로필 확인하기
        </button>
      </div>
    </div>
  );
};

export default MatchingSuccess;