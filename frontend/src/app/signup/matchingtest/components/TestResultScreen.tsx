// src/app/signup/matchingtest/components/TestResultScreen.tsx
'use client'
import React from 'react';
import { CheckCircle, Shield, FileText, Clock } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { BackgroundElements } from './BackgroundElements';

const guides = [
  {
    icon: Shield,
    title: "보안과 진실성을 위해",
    description: "우리의 서비스는 안전하고 신뢰할 수 있는 만남을 위해 작성해주신 정보를 뒷받침하는 서류를 받고 있습니다.",
    bgColor: "from-blue-500 to-cyan-500",
    special: false
  },
  {
    icon: FileText,
    title: "서류 제출 필요",
    description: "마이페이지에서 신분증, 직업증명서 등의 인증 서류를 제출해주시면 됩니다.",
    bgColor: "from-purple-500 to-pink-500",
    special: false
  },
  {
    icon: Clock,
    title: "14일 이내 제출",
    description: "서류 제출 후 검토를 거쳐 최종 가입이 완료됩니다.",
    bgColor: "from-orange-500 to-red-500",
    special: true
  }
];

const progressSteps = [
  {
    id: 1,
    title: '기본 정보 작성 완료',
    status: 'completed',
    icon: CheckCircle,
    bgColor: 'bg-green-500'
  },
  {
    id: 2,
    title: '매칭 테스트 완료',
    status: 'completed',
    icon: CheckCircle,
    bgColor: 'bg-green-500'
  },
  {
    id: 3,
    title: '마이페이지에서 서류 제출',
    status: 'current',
    bgColor: 'bg-orange-500'
  },
  {
    id: 4,
    title: '검토 후 최종 가입 완료',
    status: 'pending',
    bgColor: 'bg-gray-500'
  }
];

export const TestResultScreen = ({ 
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  onRestart,
  isSubmitting = false,
  submitError = null
}: { 
  onRestart: () => void;
  isSubmitting?: boolean;
  submitError?: string | null;
}) => {
  const router = useRouter();

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900 flex flex-col max-w-md mx-auto relative overflow-hidden">
      <BackgroundElements />

      <div className="flex-1 flex flex-col justify-center p-6 relative z-10 pt-16">
        {/* Success Message */}
        <div className="text-center mb-8 animate-fade-in">
          <div className="w-20 h-20 bg-gradient-to-r from-green-500 to-emerald-500 rounded-full mx-auto flex items-center justify-center shadow-2xl mb-6 animate-pulse-glow">
            <CheckCircle className="w-10 h-10 text-white" />
          </div>
          <h2 className="text-3xl font-bold text-white mb-4">
            회원가입 및 매칭 테스트 완료!
          </h2>
          <p className="text-gray-300 text-lg leading-relaxed mb-4">
            회원가입과 매칭 테스트까지<br />
            모두 완료해주시느라 정말 수고하셨습니다
          </p>
          <p className="text-pink-300 text-base leading-relaxed font-medium">
            고생해주신만큼 최선의 상대를<br />
            매칭시켜드리기 위해 노력하겠습니다<br />
            감사합니다
          </p>
          
          {/* 답변 제출 상태 표시 */}
          {isSubmitting && (
            <div className="mt-4 p-3 bg-blue-500/20 border border-blue-500/30 rounded-lg">
              <p className="text-blue-200 text-sm">
                💫 답변 제출 중입니다...
              </p>
            </div>
          )}
          
          {/* 답변 제출 오류가 있었을 때 알림 */}
          {submitError && (
            <div className="mt-4 p-3 bg-yellow-500/20 border border-yellow-500/30 rounded-lg">
              <p className="text-yellow-200 text-sm">
                💡 참고: 답변 제출 중 일부 오류가 발생했지만, 회원가입은 성공적으로 완료되었습니다.
              </p>
            </div>
          )}
        </div>

        {/* Guide Cards */}
        <div className="space-y-6 animate-slide-up mb-8">
          {guides.map((guide, index) => (
            <div 
              key={index}
              className={`backdrop-blur-md rounded-2xl p-6 shadow-xl border ${
                guide.special 
                  ? 'bg-gradient-to-r from-orange-500/20 to-red-500/20 border-orange-400/30' 
                  : 'bg-white/10 border-white/20'
              }`}
            >
              <div className="flex items-start space-x-4">
                <div className={`w-12 h-12 bg-gradient-to-r ${guide.bgColor} rounded-full flex items-center justify-center flex-shrink-0`}>
                  <guide.icon className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h4 className="text-lg font-semibold text-white mb-2">{guide.title}</h4>
                  <p className="text-gray-200 leading-relaxed">{guide.description}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Progress Steps */}
        <div className="bg-white/5 backdrop-blur-md rounded-2xl p-6 border border-white/10 mb-8 animate-slide-up">
          <h4 className="text-lg font-semibold text-white mb-4 text-center">다음 단계</h4>
          <div className="space-y-3">
            {progressSteps.map((step) => (
              <div key={step.id} className="flex items-center space-x-3">
                <div className={`w-6 h-6 ${step.bgColor} rounded-full flex items-center justify-center flex-shrink-0`}>
                  {step.icon ? (
                    <step.icon className="w-4 h-4 text-white" />
                  ) : (
                    <span className="text-white text-xs font-bold">{step.id}</span>
                  )}
                </div>
                <span className={
                  step.status === 'completed' ? 'text-gray-300' :
                  step.status === 'current' ? 'text-white' :
                  'text-gray-400'
                }>
                  {step.title}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="space-y-4">
          <button
            onClick={() => router.push('/')}
            className="w-full bg-gradient-to-r from-pink-600 to-purple-600 text-white py-4 rounded-2xl font-semibold text-lg shadow-xl hover:shadow-2xl transform hover:scale-[1.02] transition-all duration-200"
          >
            홈으로 이동
          </button>
          <p className="text-center text-sm text-gray-400">
            마이페이지는 상단 메뉴에서 확인하실 수 있습니다
          </p>
        </div>
      </div>
    </div>
  );
};