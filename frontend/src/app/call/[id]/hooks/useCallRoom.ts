// src/app/call/[id]/hooks/useCallRoom.ts
'use client'
import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';

export const useCallRoom = () => {
  const [isConnected, setIsConnected] = useState(false);
  const [callDuration, setCallDuration] = useState(0);
  const [isSpeakerOn, setIsSpeakerOn] = useState(false);
  const [mounted, setMounted] = useState(false);
  const router = useRouter();
  const styleAdded = useRef(false);

  // 시간 포맷 함수
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // CSS 애니메이션 추가
  useEffect(() => {
    if (styleAdded.current) return;
    
    const style = document.createElement('style');
    style.id = 'call-room-animations';
    style.textContent = `
      @keyframes fade-in {
        from { opacity: 0; transform: translateY(20px); }
        to { opacity: 1; transform: translateY(0); }
      }
      @keyframes pulse-glow {
        0%, 100% { box-shadow: 0 0 20px rgba(34, 197, 94, 0.4); }
        50% { box-shadow: 0 0 30px rgba(34, 197, 94, 0.6); }
      }
      @keyframes heartbeat {
        0%, 100% { transform: scale(1); }
        50% { transform: scale(1.05); }
      }
      @keyframes modal-appear {
        from { opacity: 0; transform: scale(0.9); }
        to { opacity: 1; transform: scale(1); }
      }
      .animate-fade-in {
        animation: fade-in 0.6s ease-out forwards;
      }
      .animate-pulse-glow {
        animation: pulse-glow 2s ease-in-out infinite;
      }
      .animate-heartbeat {
        animation: heartbeat 3s ease-in-out infinite;
      }
      .animate-modal-appear {
        animation: modal-appear 0.3s ease-out forwards;
      }
    `;
    
    if (!document.getElementById('call-room-animations')) {
      document.head.appendChild(style);
    }
    
    styleAdded.current = true;
  }, []);

  // 컴포넌트 마운트 및 연결 처리
  useEffect(() => {
    setMounted(true);
    const timer = setTimeout(() => setIsConnected(true), 3000);
    return () => clearTimeout(timer);
  }, []);

  // 통화 시간 카운터
  useEffect(() => {
    if (!isConnected || !mounted) return;

    const timer = setInterval(() => {
      setCallDuration(prev => {
        const newDuration = prev + 1;
        // 8분(480초) 도달 시 자동으로 종료 페이지로 이동
        if (newDuration >= 480) {
          router.push('/call/end');
          return prev;
        }
        return newDuration;
      });
    }, 1000);

    return () => {
      clearInterval(timer);
    };
  }, [isConnected, mounted, router]);

  const handleToggleSpeaker = () => {
    setIsSpeakerOn(!isSpeakerOn);
  };

  const handleEndCall = () => {
    if (confirm('통화를 종료하시겠습니까?')) {
      // 수동 종료 시 88통화 메인으로 이동
      router.push('/call');
    }
  };

  return {
    isConnected,
    callDuration,
    isSpeakerOn,
    mounted,
    formatTime,
    handleToggleSpeaker,
    handleEndCall
  };
};