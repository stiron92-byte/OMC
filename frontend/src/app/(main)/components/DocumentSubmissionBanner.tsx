// src/app/(main)/components/DocumentSubmissionBanner.tsx
'use client'
import React, { useState } from 'react';
import { FileText, Sparkles, ArrowRight, BookOpen } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useUser } from '@/app/login/store/AuthContext';

export const DocumentSubmissionBanner = () => {
  const [isDocumentSubmitted] = useState(false);
  const router = useRouter();
  const user = useUser();

  console.log('DocumentSubmissionBanner - user:', user);
  console.log('DocumentSubmissionBanner - user.id:', user?.id);

  // 🔒 비로그인 사용자는 배너를 보여주지 않음
  if (!user) {
    console.log('User not authenticated, hiding DocumentSubmissionBanner');
    return null;
  }

  // 서류가 이미 제출된 경우 컴포넌트를 렌더링하지 않음
  if (isDocumentSubmitted) {
    console.log('isDocumentSubmitted is true, hiding banner');
    return null;
  }

  // stage_status에서 값 추출 - 안전한 속성 접근
  let surveyCompleted = false;
  let documentVerified = false;
  
  try {
    // @ts-expect-error - user 객체의 동적 속성 접근
    const stageStatus = user?.stage_info?.stage_status;
    console.log('stageStatus',stageStatus);
    surveyCompleted = stageStatus?.survey_completed || false;
    documentVerified = stageStatus?.document_verified || false;
  } catch (error) {
    console.log('Error accessing stage_status:', error);
    // 기본값 유지
  }
  
  console.log('surveyCompleted:', surveyCompleted);
  console.log('documentVerified:', documentVerified);

  // 진행률과 액션 결정
  let registrationProgress = 100; // 기본값
  let actionText = '완료됨';
  let actionHandler = () => {};
  let actionIcon = <Sparkles className="w-4 h-4" />;
  let titleText = '모든 단계 완료';
  let descriptionText = '모든 인증이 완료되었습니다';

  if (!surveyCompleted) {
    // 설문조사 미완료 시 50%
    registrationProgress = 50;
    actionText = '매칭 테스트 하기';
    actionHandler = () => router.push('/signup/matchingtest');
    actionIcon = <BookOpen className="w-4 h-4 group-hover:rotate-12 transition-transform duration-300" />;
    titleText = '매칭 테스트 필요';
    descriptionText = '매칭 테스트를 완료해야 매칭을 할 수 있어요';
  } else if (!documentVerified) {
    // 서류 미인증 시 75%
    registrationProgress = 75;
    actionText = '인증하러 가기';
    actionHandler = () => router.push('/verification');
    actionIcon = <FileText className="w-4 h-4 group-hover:rotate-12 transition-transform duration-300" />;
    titleText = '서류 인증 필요';
    descriptionText = '서류 인증을 완료해야 매칭을 할 수 있어요';
  }

  // 모든 단계가 완료된 경우 컴포넌트를 렌더링하지 않음
  if (surveyCompleted && documentVerified) {
    console.log('Both survey and document completed, hiding banner');
    return null;
  }
  
  console.log('Banner should be visible now!');

  return (
    <>
      <style jsx>{`
        @keyframes shimmer {
          0% { transform: translateX(-100%) skewX(12deg); }
          100% { transform: translateX(200%) skewX(12deg); }
        }
        .animate-shimmer {
          animation: shimmer 2s infinite;
        }
      `}</style>
      
      <div className="mb-6 relative mt-6"> 
        {/* 글로우 효과 */}
        <div className="absolute inset-0 bg-gradient-to-r from-pink-500/15 via-purple-500/15 to-indigo-500/15 rounded-2xl blur-lg"></div>
        
        {/* 메인 카드 */}
        <div className="relative bg-gradient-to-br from-pink-500/10 via-purple-500/10 to-indigo-500/10 backdrop-blur-xl rounded-2xl p-4 border border-white/20 shadow-xl overflow-hidden">
          {/* 배경 패턴 */}
          <div className="absolute top-0 right-0 w-20 h-20 opacity-10">
            <div className="w-full h-full bg-gradient-to-br from-pink-400 to-purple-400 rounded-full blur-xl"></div>
          </div>

          <div className="relative z-10">
            {/* 헤더 섹션 - 더 컴팩트하게 */}
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-3">
                <div className="relative">
                  <div className="w-10 h-10 bg-gradient-to-r from-pink-500 to-purple-500 rounded-xl flex items-center justify-center shadow-lg">
                    <Sparkles className="w-5 h-5 text-white animate-pulse" />
                  </div>
                  <div className="absolute -top-1 -right-1 w-4 h-4 bg-gradient-to-r from-yellow-400 to-orange-400 rounded-full flex items-center justify-center">
                    <span className="text-white text-xs font-bold">!</span>
                  </div>
                </div>
                
                <div>
                  <h3 className="text-lg font-bold text-white bg-gradient-to-r from-pink-300 to-purple-300 bg-clip-text text-transparent">
                    {titleText}
                  </h3>
                  <p className="text-gray-300 text-xs">
                    {descriptionText}
                  </p>
                </div>
              </div>

              <div className="text-right">
                <div className="text-lg font-bold text-white">{registrationProgress}%</div>
                <div className="text-xs text-gray-400">진행률</div>
              </div>
            </div>

            {/* 진행률 바 - 더 얇게 */}
            <div className="mb-4">
              <div className="relative h-2 bg-white/10 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-500 rounded-full transition-all duration-1000 ease-out relative"
                  style={{ width: `${registrationProgress}%` }}
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-pink-400 to-purple-400 rounded-full animate-pulse"></div>
                </div>
                <div className="absolute top-0 left-0 h-full w-4 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shimmer"></div>
              </div>
            </div>

            {/* 액션 버튼 - 더 작게 */}
            <button
              onClick={actionHandler}
              className="group w-full bg-gradient-to-r from-pink-600 via-purple-600 to-indigo-600 hover:from-pink-500 hover:via-purple-500 hover:to-indigo-500 text-white py-3 px-4 rounded-xl font-semibold text-sm shadow-xl hover:shadow-pink-500/25 transform hover:scale-[1.02] transition-all duration-300 flex items-center justify-center space-x-2 relative overflow-hidden"
            >
              {/* 버튼 글로우 효과 */}
              <div className="absolute inset-0 bg-gradient-to-r from-pink-600/50 to-purple-600/50 rounded-xl blur-lg group-hover:blur-xl transition-all duration-300"></div>
              
              <div className="relative flex items-center space-x-2">
                {actionIcon}
                <span>{actionText}</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform duration-300" />
              </div>

              {/* 버튼 내부 반짝이는 효과 */}
              <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-r from-transparent via-white/20 to-transparent animate-shimmer"></div>
            </button>
          </div>
        </div>

        {/* 추가 장식 요소 - 더 작게 */}
        <div className="absolute top-2 right-4 w-1.5 h-1.5 bg-pink-400 rounded-full animate-pulse"></div>
        <div className="absolute bottom-4 left-2 w-1 h-1 bg-purple-400 rounded-full animate-pulse" style={{animationDelay: '0.5s'}}></div>
      </div>
    </>
  );
}; 