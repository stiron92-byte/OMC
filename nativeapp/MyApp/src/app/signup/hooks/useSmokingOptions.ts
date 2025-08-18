// src/app/signup/hooks/useSmokingOptions.ts - 흡연 옵션 관리
import { useState, useEffect } from 'react';
import { getSmokingTypes } from '../services/signupApi';

interface SmokingOption {
  display: string;
  value: string;
  code: string;
}

interface SmokingData {
  smokingData: SmokingOption[];
  isLoading: boolean;
  error: Error | null;
}

// API 응답 데이터 타입 정의
interface SmokingTypeResponse {
  smoking_code: string;
  display_name: string;
  sort_order: number;
  is_active: boolean;
}

export const useSmokingOptions = (): SmokingData => {
  const [smokingData, setSmokingData] = useState<SmokingOption[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    const loadSmokingOptions = async () => {
      try {
        setIsLoading(true);
        setError(null);

        console.log('🚭 흡연 정보 로딩 시작...');

        const smokingData = await getSmokingTypes();
        
        console.log('🚭 흡연 API 응답:', smokingData);

        // 흡연 데이터 변환
        const transformedSmokingOptions: SmokingOption[] = (smokingData as SmokingTypeResponse[])
          .filter((item: SmokingTypeResponse) => item.is_active)
          .sort((a: SmokingTypeResponse, b: SmokingTypeResponse) => a.sort_order - b.sort_order)
          .map((item: SmokingTypeResponse) => ({
            display: item.display_name,
            value: item.smoking_code,
            code: item.smoking_code
          }));

        setSmokingData(transformedSmokingOptions);
        
        console.log('🚭 변환된 흡연 옵션:', transformedSmokingOptions);

      } catch (err) {
        console.error('흡연 정보 로딩 실패:', err);
        setError(err as Error);
        
        // 에러 발생 시 기본 옵션 제공
        setSmokingData([
          { display: '안함', value: 'SM01', code: 'SM01' },
          { display: '가끔', value: 'SM02', code: 'SM02' },
          { display: '자주', value: 'SM03', code: 'SM03' }
        ]);
      } finally {
        setIsLoading(false);
      }
    };

    loadSmokingOptions();
  }, []);

  return {
    smokingData,
    isLoading,
    error
  };
}; 