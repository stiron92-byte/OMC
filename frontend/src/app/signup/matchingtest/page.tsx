'use client'
import React, { useState, useEffect } from 'react';
import { Heart, Shield, FileText, Clock, CheckCircle } from 'lucide-react';
import { useRouter } from 'next/navigation';

// Header 컴포넌트
interface HeaderProps {
  currentStep: number;
  totalSteps: number;
  onPrevStep: () => void;
  canGoPrev: boolean;
}
const Header = ({ currentStep, totalSteps, onPrevStep, canGoPrev }: HeaderProps) => (
  <header className="flex justify-between items-center p-6 relative z-10">
    <button
      onClick={onPrevStep}
      disabled={!canGoPrev}
      className={`p-3 rounded-full transition-all duration-200 ${
        canGoPrev 
          ? 'text-white/80 hover:text-white hover:bg-white/10' 
          : 'text-white/30 cursor-not-allowed'
      }`}
    >
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
      </svg>
    </button>
    
    <div className="text-white/60 text-sm font-medium">
      {currentStep + 1} / {totalSteps}
    </div>
    
    <div className="w-12 h-12"></div> {/* 오른쪽 공간 확보 */}
  </header>
);

interface Answer {
  questionId: string;
  optionId: string;
}

// Heart JSX 타입 오류 우회용 래퍼
const HeartIcon = Heart as React.ComponentType<React.SVGProps<SVGSVGElement>>;

const MatchingTest = () => {
  const [currentStep, setCurrentStep] = useState<number>(-1); // -1: 시작 화면, 0~: 질문 화면
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [showResult, setShowResult] = useState<boolean>(false);
  const router = useRouter();

  // 매칭 테스트 질문들
  const questions = [
    {
      id: 'first_impression',
      question: '새로운 사람과 첫 만남에서\n가장 먼저 눈에 들어오는 것은?',
      icon: '👁️',
      options: [
        { 
          id: 'a', 
          text: '품격 있는 외모와 차림새', 
          desc: '역시 첫인상이 중요하다' 
        },
        { 
          id: 'b', 
          text: '대화하는 방식과 눈빛', 
          desc: '그 사람의 진짜 모습이 보인다' 
        },
        { 
          id: 'c', 
          text: '안정적이고 신뢰할 만한 분위기', 
          desc: '현실적인 부분도 고려해야지' 
        }
      ]
    },
    {
      id: 'ideal_partner',
      question: '이상적인 파트너를\n선택한다면?',
      icon: '💕',
      purpose: '외형적 매력 vs 내면적 호환성 vs 실용적 조건의 우선순위',
      options: [
        { 
          id: 'a', 
          text: '나이에 상관없이 여전히 매력적이고 활력 넘치는 분' 
        },
        { 
          id: 'b', 
          text: '인생 가치관이 비슷하고 깊이 있는 대화가 통하는 분' 
        },
        { 
          id: 'c', 
          text: '경제적으로 안정되고 인생 설계가 확실한 분' 
        }
      ]
    },
    {
      id: 'profile_priority',
      question: '온라인 데이팅 프로필에서\n가장 중요하게 보는 부분은?',
      icon: '📱',
      purpose: '첫인상 형성 시 중점 요소',
      options: [
        { 
          id: 'a', 
          text: '사진', 
          desc: '자연스럽고 진솔한 모습이 담겨 있는지' 
        },
        { 
          id: 'b', 
          text: '자기소개 글', 
          desc: '교양과 인품이 드러나는 문장력' 
        },
        { 
          id: 'c', 
          text: '기본 정보', 
          desc: '학력, 직업, 거주지 등 현실적 조건들' 
        }
      ]
    },
    {
      id: 'date_conflict',
      question: '첫 데이트에서 상대방이\n30분 늦었을 때 당신의 반응은?',
      icon: '⏰',
      options: [
        { 
          id: 'a', 
          text: '"교통이 복잡했나 보네요. 괜찮습니다"', 
          desc: '여유롭게 이해한다' 
        },
        { 
          id: 'b', 
          text: '"좀 걱정했어요. 연락 주셨으면 좋았을 텐데..."', 
          desc: '솔직한 마음을 표현한다' 
        },
        { 
          id: 'c', 
          text: '특별한 언급 없이 넘어간다', 
          desc: '굳이 문제 삼고 싶지 않다' 
        }
      ]
    },
    {
      id: 'love_expression',
      question: '사랑하는 마음을\n가장 잘 표현하는 방법은?',
      icon: '💝',
      options: [
        { 
          id: 'a', 
          text: '"고맙습니다", "사랑해요" 진심을 담은 말로 표현하기' 
        },
        { 
          id: 'b', 
          text: '바쁜 일상 속에서도 함께하는 소중한 시간 만들기' 
        },
        { 
          id: 'c', 
          text: '자연스러운 스킨십으로 따뜻한 마음 전하기' 
        }
      ]
    }
  ];

  useEffect(() => {
    const style = document.createElement('style');
    style.textContent = `
      @keyframes fade-in {
        from { opacity: 0; transform: translateY(20px); }
        to { opacity: 1; transform: translateY(0); }
      }
      @keyframes slide-up {
        from { opacity: 0; transform: translateY(30px); }
        to { opacity: 1; transform: translateY(0); }
      }
      @keyframes pulse-glow {
        0%, 100% { box-shadow: 0 0 20px rgba(34, 197, 94, 0.4); }
        50% { box-shadow: 0 0 30px rgba(34, 197, 94, 0.6); }
      }
      .animate-fade-in {
        animation: fade-in 0.5s ease-out;
      }
      .animate-slide-up {
        animation: slide-up 0.5s ease-out 0.2s both;
      }
      .animate-pulse-glow {
        animation: pulse-glow 2s ease-in-out infinite;
      }
    `;
    document.head.appendChild(style);
    
    return () => {
      document.head.removeChild(style);
    };
  }, []);

  const startTest = () => {
    setCurrentStep(0);
  };

  const handleAnswer = (questionId: string, optionId: string) => {
    const newAnswers = [...answers];
    newAnswers[currentStep] = { questionId, optionId };
    setAnswers(newAnswers);

    // 자동으로 다음 단계로 진행
    setTimeout(() => {
      if (currentStep < questions.length - 1) {
        setCurrentStep(currentStep + 1);
      } else {
        // 테스트 완료
        setShowResult(true);
      }
    }, 300);
  };

  const prevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    } else if (currentStep === 0) {
      setCurrentStep(-1); // 첫 질문에서 뒤로가면 시작 화면으로
    }
  };

  const restartTest = () => {
    setCurrentStep(-1);
    setAnswers([]);
    setShowResult(false);
  };

  if (showResult) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900 flex flex-col max-w-md mx-auto relative overflow-hidden">
        {/* Background Hearts */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <HeartIcon className="absolute top-20 left-8 text-pink-400/20 w-6 h-6 animate-pulse" />
          <HeartIcon className="absolute top-40 right-6 text-purple-400/30 w-8 h-8 animate-pulse" style={{animationDelay: '1s'}} />
          <HeartIcon className="absolute bottom-32 right-8 text-indigo-400/20 w-5 h-5 animate-pulse" style={{animationDelay: '0.5s'}} />
        </div>

        {/* Document Submission Guide */}
        <div className="flex-1 flex flex-col justify-center p-6 relative z-10 pt-16">
          <div className="text-center mb-8 animate-fade-in">
            <div className="w-20 h-20 bg-gradient-to-r from-green-500 to-emerald-500 rounded-full mx-auto flex items-center justify-center shadow-2xl mb-6 animate-pulse-glow">
              <CheckCircle className="w-10 h-10 text-white" />
            </div>
            <h2 className="text-3xl font-bold text-white mb-4">
              감사합니다!
            </h2>
            <p className="text-gray-300 text-lg leading-relaxed mb-4">
              여기까지 가입을 진행해주시느라<br />
              정말 수고하셨습니다
            </p>
            <p className="text-pink-300 text-base leading-relaxed font-medium">
              고생해주신만큼 최선의 상대를<br />
              매칭시켜드리기 위해 노력하겠습니다<br />
              감사합니다
            </p>
          </div>

          <div className="space-y-6 animate-slide-up mb-8">
            {/* 보안 안내 */}
            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 shadow-xl border border-white/20">
              <div className="flex items-start space-x-4">
                <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-full flex items-center justify-center flex-shrink-0">
                  <Shield className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h4 className="text-lg font-semibold text-white mb-2">보안과 진실성을 위해</h4>
                  <p className="text-gray-200 leading-relaxed">
                    우리의 서비스는 안전하고 신뢰할 수 있는 만남을 위해 
                    작성해주신 정보를 뒷받침하는 서류를 받고 있습니다.
                  </p>
                </div>
              </div>
            </div>

            {/* 서류 제출 안내 */}
            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 shadow-xl border border-white/20">
              <div className="flex items-start space-x-4">
                <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center flex-shrink-0">
                  <FileText className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h4 className="text-lg font-semibold text-white mb-2">서류 제출 필요</h4>
                  <p className="text-gray-200 leading-relaxed">
                    마이페이지에서 신분증, 직업증명서 등의 
                    인증 서류를 제출해주시면 됩니다.
                  </p>
                </div>
              </div>
            </div>

            {/* 기간 안내 */}
            <div className="bg-gradient-to-r from-orange-500/20 to-red-500/20 backdrop-blur-md rounded-2xl p-6 border border-orange-400/30">
              <div className="flex items-start space-x-4">
                <div className="w-12 h-12 bg-gradient-to-r from-orange-500 to-red-500 rounded-full flex items-center justify-center flex-shrink-0">
                  <Clock className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h4 className="text-lg font-semibold text-white mb-2">14일 이내 제출</h4>
                  <p className="text-gray-200 leading-relaxed">
                    서류 제출 후 검토를 거쳐 
                    최종 가입이 완료됩니다.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* 진행 단계 */}
          <div className="bg-white/5 backdrop-blur-md rounded-2xl p-6 border border-white/10 mb-8 animate-slide-up">
            <h4 className="text-lg font-semibold text-white mb-4 text-center">다음 단계</h4>
            <div className="space-y-3">
              <div className="flex items-center space-x-3">
                <div className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center flex-shrink-0">
                  <CheckCircle className="w-4 h-4 text-white" />
                </div>
                <span className="text-gray-300">기본 정보 작성 완료</span>
              </div>
              <div className="flex items-center space-x-3">
                <div className="w-6 h-6 bg-orange-500 rounded-full flex items-center justify-center flex-shrink-0">
                  <span className="text-white text-xs font-bold">2</span>
                </div>
                <span className="text-white">마이페이지에서 서류 제출</span>
              </div>
              <div className="flex items-center space-x-3">
                <div className="w-6 h-6 bg-gray-500 rounded-full flex items-center justify-center flex-shrink-0">
                  <span className="text-white text-xs font-bold">3</span>
                </div>
                <span className="text-gray-400">검토 후 최종 가입 완료</span>
              </div>
            </div>
          </div>

          {/* 홈으로 이동 버튼 */}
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
  }

  // 시작 화면
  if (currentStep === -1) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900 flex flex-col max-w-md mx-auto relative overflow-hidden">
        {/* Background Hearts */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <HeartIcon className="absolute top-20 left-8 text-pink-400/20 w-6 h-6 animate-pulse" />
          <HeartIcon className="absolute top-40 right-6 text-purple-400/30 w-8 h-8 animate-bounce" style={{animationDelay: '1s'}} />
          <HeartIcon className="absolute bottom-32 right-8 text-indigo-400/20 w-5 h-5 animate-bounce" style={{animationDelay: '0.5s'}} />
          <HeartIcon className="absolute top-60 left-6 text-indigo-400/20 w-4 h-4 animate-pulse" style={{animationDelay: '2s'}} />
          <HeartIcon className="absolute bottom-60 left-12 text-purple-400/30 w-7 h-7 animate-pulse" style={{animationDelay: '1.5s'}} />
        </div>

        {/* Main Content */}
        <div className="flex-1 flex flex-col justify-center p-6 relative z-10 pt-16">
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

          {/* Why Test */}
          <div className="space-y-4 mb-12 animate-slide-up">
            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-5 shadow-xl border border-white/20">
              <div className="flex items-start space-x-4">
                <div className="w-10 h-10 bg-gradient-to-r from-pink-500 to-purple-500 rounded-full flex items-center justify-center flex-shrink-0">
                  <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                </div>
                <div>
                  <h3 className="font-semibold text-white mb-1">정확한 매칭 분석</h3>
                  <p className="text-sm text-gray-300">당신의 연애 스타일과 선호도를 정확히 파악하여 가장 적합한 상대를 찾아드립니다</p>
                </div>
              </div>
            </div>

            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-5 shadow-xl border border-white/20">
              <div className="flex items-start space-x-4">
                <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-indigo-500 rounded-full flex items-center justify-center flex-shrink-0">
                  <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <div>
                  <h3 className="font-semibold text-white mb-1">심리학 기반 분석</h3>
                  <p className="text-sm text-gray-300">연애 심리학을 기반으로 한 과학적인 질문들로 당신의 진짜 성향을 분석합니다</p>
                </div>
              </div>
            </div>

            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-5 shadow-xl border border-white/20">
              <div className="flex items-start space-x-4">
                <div className="w-10 h-10 bg-gradient-to-r from-indigo-500 to-pink-500 rounded-full flex items-center justify-center flex-shrink-0">
                  <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <div>
                  <h3 className="font-semibold text-white mb-1">빠른 완료</h3>
                  <p className="text-sm text-gray-300">단 5개의 질문으로 2분 만에 완료할 수 있는 간단하고 효과적인 테스트입니다</p>
                </div>
              </div>
            </div>
          </div>

          {/* Start Button */}
          <div className="animate-slide-up">
            <button
              onClick={startTest}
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
  }

  const currentQuestion = questions[currentStep];
  const progress = ((currentStep + 1) / questions.length) * 100;

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900 flex flex-col max-w-md mx-auto relative overflow-hidden">
      {/* Background Hearts */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <HeartIcon className="absolute top-20 left-8 text-pink-400/20 w-6 h-6 animate-pulse" />
        <HeartIcon className="absolute top-40 right-6 text-purple-400/30 w-8 h-8 animate-bounce" style={{animationDelay: '1s'}} />
        <HeartIcon className="absolute bottom-32 right-8 text-indigo-400/20 w-5 h-5 animate-bounce" style={{animationDelay: '0.5s'}} />
      </div>

      <Header 
        currentStep={currentStep}
        totalSteps={questions.length}
        onPrevStep={prevStep}
        canGoPrev={currentStep >= 0}
      />

      {/* Main Content */}
      <main className="flex-1 px-6 py-6 relative z-10">
        <div className="h-full flex flex-col">
          {/* Progress */}
          <div className="mb-8">
            <div className="w-full bg-white/20 rounded-full h-2">
              <div 
                className="bg-gradient-to-r from-pink-500 to-purple-500 h-2 rounded-full transition-all duration-500"
                style={{ width: `${progress}%` }}
              ></div>
            </div>
          </div>

          {/* Question */}
          <div className="flex-1 flex flex-col justify-center">
            <div className="text-center mb-8 animate-fade-in">
              <div className="text-5xl mb-6">{currentQuestion.icon}</div>
              <h2 className="text-3xl font-bold text-white mb-4 leading-tight whitespace-pre-line">
                {currentQuestion.question}
              </h2>
              {currentQuestion.purpose && (
                <p className="text-gray-300 text-sm mb-4">
                  측정 목적: {currentQuestion.purpose}
                </p>
              )}
            </div>

            <div className="space-y-4 animate-slide-up">
              {currentQuestion.options.map((option) => (
                <button
                  key={option.id}
                  onClick={() => handleAnswer(currentQuestion.id, option.id)}
                  className="w-full p-5 text-left rounded-2xl transition-all duration-200 backdrop-blur-md border bg-white/10 hover:bg-white/20 text-white border-white/20 hover:scale-[1.02] active:scale-[0.98]"
                >
                  <div className="font-medium mb-1">{option.text}</div>
                  {'desc' in option && option.desc && (
                    <div className="text-sm text-gray-300">
                      {option.desc}
                    </div>
                  )}
                </button>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default MatchingTest;