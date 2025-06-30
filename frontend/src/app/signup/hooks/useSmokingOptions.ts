'use client'
import { useState, useEffect } from 'react';
import { getSmokingTypes } from '../api/location';

// API 응답 타입 정의
interface SmokingItem {
  smoking_code: string;
  display_name: string;
  is_active: boolean;
  sort_order: number;
}

export const useSmokingOptions = () => {
  const [smokingOptions, setSmokingOptions] = useState<string[]>([]);
  const [smokingCodes, setSmokingCodes] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // 백업용 하드코딩 데이터 (API 실패 시 사용)
  const fallbackSmokingOptions = [
    '비흡연',
    '가끔',
    '자주'
  ];

  useEffect(() => {
    const fetchSmokingData = async () => {
      try {
        setIsLoading(true);
        setError(null);
        
        console.log('🚭 흡연 옵션 데이터 로딩 시작...');
        
        // API에서 흡연 데이터 가져오기
        const smokingData = await getSmokingTypes();
        console.log('smokingData', smokingData);
        
        if (Array.isArray(smokingData)) {
          // 활성화된 흡연만 필터링하고 정렬 (is_active가 true인 것만)
          const activeSmokings = smokingData
            .filter((smoking: SmokingItem) => smoking.is_active === true)
            .sort((a: SmokingItem, b: SmokingItem) => a.sort_order - b.sort_order);
          
          console.log('✅ 활성화된 흡연 데이터:', activeSmokings);
          
          // smokingOptions와 smokingCodes 매핑 생성
          const optionsList: string[] = [];
          const codeMap: Record<string, string> = {};
          
          activeSmokings.forEach((smoking: SmokingItem) => {
            const displayName = smoking.display_name;
            const smokingCode = smoking.smoking_code;
            
            optionsList.push(displayName);
            codeMap[displayName] = smokingCode;
          });
          
          console.log('🚭 흡연 매핑 완료:', { optionsList, codeMap });
          
          setSmokingOptions(optionsList);
          setSmokingCodes(codeMap);
          
        } else {
          console.warn('⚠️ API 응답이 배열이 아님:', smokingData);
          setSmokingOptions(fallbackSmokingOptions);
        }
        
      } catch (error) {
        console.error('❌ 흡연 옵션 데이터 로딩 실패:', error);
        setError(error instanceof Error ? error.message : '흡연 데이터를 불러오는데 실패했습니다.');
        
        // API 실패 시 백업 데이터 사용
        console.log('🔄 백업 흡연 데이터 사용');
        setSmokingOptions(fallbackSmokingOptions);
        
      } finally {
        setIsLoading(false);
      }
    };

    fetchSmokingData();
  }, []);

  return {
    smokingOptions,
    smokingCodes,
    isLoading,
    error,
  };
}; 