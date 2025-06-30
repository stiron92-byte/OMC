// src/app/matching/components/FeatureList.tsx
'use client'
import React from 'react';
import { Sparkles, Target, Zap } from 'lucide-react';

const features = [
  { 
    icon: Sparkles, 
    title: 'AI 알고리즘', 
    desc: '정교한 분석으로 높은 매칭율',
    bgColor: 'from-indigo-600 to-purple-600'
  },
  { 
    icon: Target, 
    title: '맞춤 추천', 
    desc: '당신만을 위한 개인화된 매칭',
    bgColor: 'from-purple-600 to-pink-600'
  },
  { 
    icon: Zap, 
    title: '빠른 매칭', 
    desc: '실시간으로 최적의 상대 찾기',
    bgColor: 'from-pink-600 to-red-600'
  }
];

export const FeatureList = () => {
  return (
    <div className="w-full max-w-sm space-y-4 mb-12">
      {features.map((feature, index) => (
        <div key={index} className="bg-white/10 backdrop-blur-md rounded-2xl p-4 shadow-xl border border-white/20 flex items-center space-x-4">
          <div className={`w-12 h-12 bg-gradient-to-r ${feature.bgColor} rounded-xl flex items-center justify-center`}>
            <feature.icon className="w-6 h-6 text-white" />
          </div>
          <div>
            <h3 className="font-semibold text-white">{feature.title}</h3>
            <p className="text-sm text-gray-300">{feature.desc}</p>
          </div>
        </div>
      ))}
    </div>
  );
};