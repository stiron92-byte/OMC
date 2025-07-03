'use client'
import { useState, useEffect } from 'react';
import { getSmokingTypes } from '../api/masterData';

// API 응답 타입 정의 (실제 API 응답 구조)
interface ApiSmokingItem {
  smoking_code: string;
  display_name: string;
  is_active: boolean;
  sort_order: number;
}

// 내부 사용 타입 정의
interface SmokingItem {
  smoking_code: string;
  display_name: string;
  is_active: boolean;
  sort_order: number;
}

export const useSmokingOptions = () => {
  const [smokingData, setSmokingData] = useState<SmokingItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // 백업용 하드코딩 데이터 (API 실패 시 사용)
  const fallbackSmokingData: SmokingItem[] = [
    { smoking_code: 'NEVER', display_name: '비흡연', is_active: true, sort_order: 1 },
    { smoking_code: 'QUIT', display_name: '금연', is_active: true, sort_order: 2 },
    { smoking_code: 'OCCASIONAL', display_name: '가끔', is_active: true, sort_order: 3 },
    { smoking_code: 'REGULAR', display_name: '흡연', is_active: true, sort_order: 4 }
  ];

  useEffect(() => {
    const fetchSmokingData = async () => {
      try {
        setIsLoading(true);
        setError(null);
        
        console.log('🚬 흡연 정보 API 호출 시작...');
        
        // API에서 흡연 데이터 가져오기
        const smokingData = await getSmokingTypes();
        console.log('smokingData', smokingData);
        
        if (Array.isArray(smokingData)) {
          // 활성화된 흡연만 필터링하고 정렬
          const activeSmoking = smokingData
            .filter((smoking: ApiSmokingItem) => smoking.is_active)
            .map((smoking: ApiSmokingItem): SmokingItem => {
              return {
                smoking_code: smoking.smoking_code,
                display_name: smoking.display_name,
                is_active: smoking.is_active,
                sort_order: smoking.sort_order
              };
            })
            .sort((a: SmokingItem, b: SmokingItem) => a.sort_order - b.sort_order);
          
          console.log('✅ 활성화된 흡연 데이터:', activeSmoking);
          
          // 데이터가 비어있으면 백업 데이터 사용
          if (activeSmoking.length === 0) {
            console.warn('⚠️ API에서 받은 흡연 데이터가 비어있음, 백업 데이터 사용');
            setSmokingData(fallbackSmokingData);
          } else {
            setSmokingData(activeSmoking);
          }
          
        } else {
          console.warn('⚠️ API 응답이 배열이 아님:', smokingData);
          setSmokingData(fallbackSmokingData);
        }
        
      } catch (error) {
        console.error('❌ 흡연 정보 API 호출 실패:', error);
        setError(error instanceof Error ? error.message : '흡연 데이터를 불러오는데 실패했습니다.');
        
        // API 실패 시 백업 데이터 사용
        console.log('🔄 백업 흡연 데이터 사용');
        setSmokingData(fallbackSmokingData);
        
      } finally {
        setIsLoading(false);
      }
    };

    fetchSmokingData();
  }, []);

  return {
    smokingData,
    isLoading,
    error,
  };
}; 