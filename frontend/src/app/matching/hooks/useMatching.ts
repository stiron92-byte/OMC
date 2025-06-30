// src/app/matching/hooks/useMatching.ts
'use client'
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

export const useMatching = () => {
  const [isMatching, setIsMatching] = useState(false);
  const router = useRouter();

  // 스크롤 초기화
  useEffect(() => {
    window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
  }, []);

  const handleMatching = () => {
    setIsMatching(true);
    
    // 3초 후 매칭 완료 후 결과 페이지로 이동
    setTimeout(() => {
      setIsMatching(false);
      // 실제로는 서버에서 받은 매칭 ID를 사용
      const matchId = 'match_' + Date.now();
      router.push(`/matching/${matchId}`);
    }, 3000);
  };

  return {
    isMatching,
    handleMatching
  };
};