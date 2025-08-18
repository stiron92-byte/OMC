// src/app/signup/hooks/useMaritalStatusOptions.ts - 결혼경험 옵션 관리
import { useState, useEffect } from 'react';
import { getMaritalStatusTypes } from '../services/signupApi';

interface MaritalStatusOption {
  display: string;
  value: string;
  code: string;
}

interface MaritalStatusData {
  maritalStatusData: MaritalStatusOption[];
  isLoading: boolean;
  error: Error | null;
}

// API 응답 데이터 타입 정의
interface MaritalStatusTypeResponse {
  status_code: string;        // marital_status_code가 아닌 status_code
  display_name: string;
  sort_order: number;
  is_active: boolean;
}

export const useMaritalStatusOptions = (): MaritalStatusData => {
  const [maritalStatusData, setMaritalStatusData] = useState<MaritalStatusOption[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    const loadMaritalStatusOptions = async () => {
      try {
        setIsLoading(true);
        setError(null);

        console.log('💒 결혼경험 정보 로딩 시작...');

        const maritalStatusData = await getMaritalStatusTypes();
        
        console.log('💒 결혼경험 API 응답:', maritalStatusData);

        // 결혼경험 데이터 변환 (실제 API 구조에 맞춰 수정)
        const transformedMaritalStatusOptions: MaritalStatusOption[] = (maritalStatusData as MaritalStatusTypeResponse[])
          .filter((item: MaritalStatusTypeResponse) => item.is_active)
          .sort((a: MaritalStatusTypeResponse, b: MaritalStatusTypeResponse) => a.sort_order - b.sort_order)
          .map((item: MaritalStatusTypeResponse) => ({
            display: item.display_name,
            value: item.status_code,      // status_code를 value로 사용
            code: item.status_code        // status_code를 code로 사용
          }));

        setMaritalStatusData(transformedMaritalStatusOptions);
        
        console.log('💒 변환된 결혼경험 옵션:', transformedMaritalStatusOptions);

      } catch (err) {
        console.error('결혼경험 정보 로딩 실패:', err);
        setError(err as Error);
        
        // 에러 발생 시 기본 옵션 제공 (실제 API 구조에 맞춘 기본값)
        setMaritalStatusData([
          { display: '미혼', value: 'SINGLE', code: 'SINGLE' },
          { display: '기혼', value: 'MARRIED', code: 'MARRIED' },
          { display: '이혼', value: 'DIVORCED', code: 'DIVORCED' },
          { display: '사별', value: 'WIDOWED', code: 'WIDOWED' },
          { display: '별거', value: 'SEPARATED', code: 'SEPARATED' },
          { display: '재혼', value: 'REMARRIED', code: 'REMARRIED' },
          { display: '확인불가', value: 'UNKNOWN', code: 'UNKNOWN' }
        ]);
      } finally {
        setIsLoading(false);
      }
    };

    loadMaritalStatusOptions();
  }, []);

  return {
    maritalStatusData,
    isLoading,
    error
  };
}; 