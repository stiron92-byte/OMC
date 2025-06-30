import React from 'react';

interface IntroductionProps {
  introduction: string;
}

const Introduction: React.FC<IntroductionProps> = ({ introduction }) => {
  return (
    <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 shadow-xl border border-white/20 mb-4">
      <h3 className="text-lg font-semibold text-white mb-3">자기소개</h3>
      <p className="text-gray-200 leading-relaxed">{introduction}</p>
    </div>
  );
};

export default Introduction;