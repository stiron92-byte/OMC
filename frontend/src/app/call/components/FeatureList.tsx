// src/app/call/components/FeatureList.tsx
'use client'
import React from 'react';
import { Clock, Users, Shield } from 'lucide-react';

const features = [
  {
    id: 'time',
    icon: Clock,
    title: '매일 저녁 8시 정각',
    description: '8분간 진행되는 특별한 시간',
    bgColor: 'from-orange-500 to-red-500'
  },
  {
    id: 'matching',
    icon: Users,
    title: '랜덤 매칭',
    description: 'AI가 선별한 이성과의 자연스러운 만남',
    bgColor: 'from-purple-500 to-pink-500'
  },
  {
    id: 'safety',
    icon: Shield,
    title: '안전한 환경',
    description: '신원 확인된 회원들과의 안전한 통화',
    bgColor: 'from-green-500 to-emerald-500'
  }
];

export const FeatureList = () => {
  return (
    <div className="space-y-4 mb-8 animate-slide-up">
      {features.map((feature) => (
        <div key={feature.id} className="bg-white/10 backdrop-blur-md rounded-2xl p-4 shadow-xl border border-white/20">
          <div className="flex items-center space-x-4">
            <div className={`w-10 h-10 bg-gradient-to-r ${feature.bgColor} rounded-full flex items-center justify-center`}>
              <feature.icon className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="font-semibold text-white">{feature.title}</h3>
              <p className="text-sm text-gray-300">{feature.description}</p>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};