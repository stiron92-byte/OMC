// src/app/signup/matchingtest/components/TestStartScreen.tsx
'use client'
import React from 'react';
import { Heart } from 'lucide-react';
import { BackgroundElements } from './BackgroundElements';

const features = [
  {
    icon: (
      <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
      </svg>
    ),
    title: "정확한 매칭 분석",
    description: "당신의 연애 스타일과 선호도를 정확히 파악하여 가장 적합한 상대를 찾아드립니다",
    bgColor: "from-pink-500 to-purple-500"
  },
  {
    icon: (
      <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
    title: "심리학 기반 분석",
    description: "연애 심리학을 기반으로 한 과학적인 질문들로 당신의 진짜 성향을 분석합니다",
    bgColor: "from-purple-500 to-indigo-500"
  },
  {
    icon: (
      <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
    title: "빠른 완료",
    description: "단 5개의 질문으로 2분 만에 완료할 수 있는 간단하고 효과적인 테스트입니다",
    bgColor: "from-indigo-500 to-pink-500"
  }
];

export const TestStartScreen = ({ onStart }) => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900 flex flex-col max-w-md mx-auto relative overflow-hidden">
      <BackgroundElements />

      <div className="flex-1 flex flex-col justify-center p-6 relative z-10 pt-16">
        {/* Main Title */}
        <div className="text-center mb-12 animate-fade-in">
          <div className="w-24 h-24 bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-500 rounded-full mx-auto flex items-center justify-center shadow-2xl mb-6 animate-pulse">
            <svg className="w-12 h-12 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
            </svg>
          </div>
          <h1 className="text-3xl font-bold text-white mb-4 leading-tight">
            AI 매칭을 위한<br />
            <span className="bg-gradient-to-r from-pink-400 to-purple-400 bg-clip-text text-transparent">
              성향 분석
            </span>
          </h1>
          <p className="text-gray-300 text-lg leading-relaxed">
            최적의 연애 상대 매칭을 위해<br />
            간단한 Q&A를 진행합니다
          </p>
        </div>

        {/* Features */}
        <div className="space-y-4 mb-12 animate-slide-up">
          {features.map((feature, index) => (
            <div key={index} className="bg-white/10 backdrop-blur-md rounded-2xl p-5 shadow-xl border border-white/20">
              <div className="flex items-start space-x-4">
                <div className={`w-10 h-10 bg-gradient-to-r ${feature.bgColor} rounded-full flex items-center justify-center flex-shrink-0`}>
                  {feature.icon}
                </div>
                <div>
                  <h3 className="font-semibold text-white mb-1">{feature.title}</h3>
                  <p className="text-sm text-gray-300">{feature.description}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Start Button */}
        <div className="animate-slide-up">
          <button
            onClick={onStart}
            className="w-full bg-gradient-to-r from-pink-600 to-purple-600 text-white py-5 rounded-2xl font-bold text-xl shadow-xl hover:shadow-2xl transform hover:scale-[1.02] transition-all duration-200 flex items-center justify-center space-x-3"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 9l3 3-3 3m-6-3h9m11-9a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span>테스트 시작하기</span>
          </button>
          <p className="text-center text-sm text-gray-400 mt-3">
            소요시간: 약 2분 • 총 5개 질문
          </p>
        </div>
      </div>
    </div>
  );
};