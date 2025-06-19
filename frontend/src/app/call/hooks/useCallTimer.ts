// src/app/call/hooks/useCallTimer.ts
'use client'
import { useState, useEffect } from 'react';

export const useCallTimer = () => {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [isEventTime, setIsEventTime] = useState(false);
  const [timeToEvent, setTimeToEvent] = useState('');
  const [mounted, setMounted] = useState(false);

  // 클라이언트에서만 마운트 상태 설정
  useEffect(() => {
    setMounted(true);
  }, []);

  // 타이머 및 이벤트 시간 체크
  useEffect(() => {
    if (!mounted) return;

    const timer = setInterval(() => {
      const now = new Date();
      setCurrentTime(now);
      
      // 매일 저녁 8시 체크 (20:00)
      const eventHour = 20;
      const currentHour = now.getHours();
      const currentMinute = now.getMinutes();
      
      // 8시 정각부터 8분간 (20:00 ~ 20:08)
      const isNowEventTime = currentHour === eventHour && currentMinute < 8;
      setIsEventTime(isNowEventTime);
      
      // 다음 이벤트까지 남은 시간 계산
      if (!isNowEventTime) {
        const nextEvent = new Date(now);
        
        if (currentHour < eventHour || (currentHour === eventHour && currentMinute >= 8)) {
          // 오늘 8시가 지났거나 아직 안됐으면
          if (currentHour >= eventHour) {
            // 내일 8시로 설정
            nextEvent.setDate(nextEvent.getDate() + 1);
          }
          nextEvent.setHours(eventHour, 0, 0, 0);
        }
        
        const timeDiff = nextEvent.getTime() - now.getTime();
        const hours = Math.floor(timeDiff / (1000 * 60 * 60));
        const minutes = Math.floor((timeDiff % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((timeDiff % (1000 * 60)) / 1000);
        
        setTimeToEvent(`${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`);
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [mounted]);

  // CSS 애니메이션 설정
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

  return {
    currentTime,
    isEventTime,
    timeToEvent,
    mounted
  };
};