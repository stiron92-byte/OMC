// src/app/matching/hooks/useMatching.ts
'use client'
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { startMatching } from '../api/matchingApi';

export const useMatching = () => {
  const [isMatching, setIsMatching] = useState(false);
  const router = useRouter();

  // 스크롤 초기화
  useEffect(() => {
    window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
  }, []);

  const handleMatching = async () => {
    console.log('🎯 매칭 시작...');
    setIsMatching(true);
    
    try {
      console.log('📡 매칭 API 호출 중...', {
        max_candidates: 5,
        min_score: 0.3
      });
      
      // 실제 API 호출
      const response = await startMatching({
        max_candidates: 5,
        min_score: 0.3
      });

      console.log('📨 API 응답:', response);

      if (response.success && response.matching_id) {
        console.log('✅ 매칭 성공! ID:', response.matching_id);
        // API 응답에서 받은 matching_id로 결과 페이지 이동
        router.push(`/matching/${response.matching_id}`);
      } else {
        console.log('⚠️ 매칭 실패, fallback ID 사용');
        // 매칭 실패 시 fallback ID 사용
        const fallbackId = 'match_' + Date.now();
        console.log('🔄 Fallback ID:', fallbackId);
        router.push(`/matching/${fallbackId}`);
      }
    } catch (error) {
      console.error('❌ 매칭 API 호출 실패:', error);
      
      // 에러 발생 시 fallback ID로 이동 (개발/테스트용)
      const fallbackId = 'match_' + Date.now();
      console.log('🔄 에러 발생으로 Fallback ID 사용:', fallbackId);
      router.push(`/matching/${fallbackId}`);
    } finally {
      console.log('🏁 매칭 프로세스 완료');
      setIsMatching(false);
    }
  };

  return {
    isMatching,
    handleMatching
  };
};