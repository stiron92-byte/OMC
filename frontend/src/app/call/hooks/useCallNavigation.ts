// src/app/call/hooks/useCallNavigation.ts
'use client'
import { useRouter } from 'next/navigation';

export const useCallNavigation = () => {
  const router = useRouter();

  const handleEventClick = () => {
    // 랜덤 8자리 아이디 생성 후 해당 call/[id]로 이동
    const randomId = Math.random().toString(36).slice(2, 10);
    console.log('88통화 참여 - 통화방 ID:', randomId);
    router.push(`/call/${randomId}`);
  };

  return {
    handleEventClick
  };
};