'use client'
import { useState, useEffect } from 'react';
import { getReligionTypes } from '../api/masterData';

// API 응답 타입 정의 (실제 API 응답 구조)
interface ApiReligionItem {
  religion_code: string;
  display_name: string;
  is_active: boolean;
  sort_order: number;
}

export const useReligionOptions = () => {
  const [religionData, setReligionData] = useState<Array<{ display: string; value: string }>>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // 백업용 하드코딩 데이터 (API 실패 시 사용)
  const fallbackReligionData: Array<{ display: string; value: string }> = [
    { display: '무교', value: 'NONE' },
    { display: '기독교', value: 'CHRISTIAN' },
    { display: '천주교', value: 'CATHOLIC' },
    { display: '불교', value: 'BUDDHIST' },
    { display: '기타', value: 'OTHER' }
  ];

  useEffect(() => {
    const fetchReligionData = async () => {
      try {
        setIsLoading(true);
        setError(null);
        
        console.log('🙏 종교 정보 API 호출 시작...');
        
        // API에서 종교 데이터 가져오기
        const religionData = await getReligionTypes();
        console.log('religionData', religionData);
        
        if (Array.isArray(religionData)) {
          // 활성화된 종교만 필터링하고 정렬
          const activeReligion = religionData
            .filter((religion: ApiReligionItem) => religion.is_active)
            .map((religion: ApiReligionItem) => ({
              display: religion.display_name,
              value: religion.religion_code
            }))
            .sort((a, b) => {
              // 기본 정렬 순서 적용
              const order = ['NONE', 'CHRISTIAN', 'CATHOLIC', 'BUDDHIST', 'OTHER'];
              return order.indexOf(a.value) - order.indexOf(b.value);
            });
          
          console.log('✅ 활성화된 종교 데이터:', activeReligion);
          
          // 데이터가 비어있으면 백업 데이터 사용
          if (activeReligion.length === 0) {
            console.warn('⚠️ API에서 받은 종교 데이터가 비어있음, 백업 데이터 사용');
            setReligionData(fallbackReligionData);
          } else {
            setReligionData(activeReligion);
          }
          
        } else {
          console.warn('⚠️ API 응답이 배열이 아님:', religionData);
          setReligionData(fallbackReligionData);
        }
        
      } catch (error) {
        console.error('❌ 종교 정보 API 호출 실패:', error);
        setError(error instanceof Error ? error.message : '종교 데이터를 불러오는데 실패했습니다.');
        
        // API 실패 시 백업 데이터 사용
        console.log('🔄 백업 종교 데이터 사용');
        setReligionData(fallbackReligionData);
        
      } finally {
        setIsLoading(false);
      }
    };

    fetchReligionData();
  }, []);

  return {
    religionData,
    isLoading,
    error,
  };
}; 