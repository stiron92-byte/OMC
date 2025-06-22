// src/app/call/end/hooks/useCallEnd.ts
'use client'
import { useState, useEffect, useRef } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';

export const useCallEnd = () => {
  const [mounted, setMounted] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();
  const styleAdded = useRef(false);
  
  // URL에서 통화 시간 가져오기 (초 단위)
  const callDuration = parseInt(searchParams?.get('duration') || '480');

  // CSS 애니메이션 추가
  useEffect(() => {
    if (styleAdded.current) return;
    
    const style = document.createElement('style');
    style.id = 'call-end-animations';
    style.textContent = `
      @keyframes fade-in {
        from { opacity: 0; transform: translateY(20px); }
        to { opacity: 1; transform: translateY(0); }
      }
      @keyframes slide-up {
        from { opacity: 0; transform: translateY(30px); }
        to { opacity: 1; transform: translateY(0); }
      }
      @keyframes bounce-in {
        0% { opacity: 0; transform: scale(0.3); }
        50% { transform: scale(1.05); }
        70% { transform: scale(0.9); }
        100% { opacity: 1; transform: scale(1); }
      }
      @keyframes heartbeat {
        0%, 100% { transform: scale(1); }
        50% { transform: scale(1.1); }
      }
      .animate-fade-in {
        animation: fade-in 0.6s ease-out forwards;
      }
      .animate-slide-up {
        animation: slide-up 0.6s ease-out 0.2s both;
      }
      .animate-bounce-in {
        animation: bounce-in 0.8s ease-out forwards;
      }
      .animate-heartbeat {
        animation: heartbeat 2s ease-in-out infinite;
      }
    `;
    
    if (!document.getElementById('call-end-animations')) {
      document.head.appendChild(style);
    }
    
    styleAdded.current = true;
  }, []);

  useEffect(() => {
    setMounted(true);
  }, []);

  // 이벤트 핸들러들
  const handleRecall = () => {
    // 재통화 요청
    if (confirm('같은 상대방과 재통화를 신청하시겠습니까?')) {
      alert('재통화 신청이 전송되었습니다!');
      router.push('/call');
    }
  };

  const handleOneOnOneMatch = () => {
    // 1:1 매칭 신청
    if (confirm('이 상대방과 1:1 매칭을 신청하시겠습니까?')) {
      alert('1:1 매칭 신청이 전송되었습니다!');
      router.push('/matching');
    }
  };

  const handleBackToMain = () => {
    router.push('/call');
  };

  return {
    mounted,
    callDuration,
    handleRecall,
    handleOneOnOneMatch,
    handleBackToMain
  };
};