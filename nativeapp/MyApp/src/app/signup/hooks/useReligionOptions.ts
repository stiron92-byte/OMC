// src/app/signup/hooks/useReligionOptions.ts - 종교 옵션 관리
import { useState, useEffect } from 'react';
import { getReligionTypes } from '../services/signupApi';

interface ReligionOption {
  display: string;
  value: string;
  code: string;
}

interface ReligionData {
  religionData: ReligionOption[];
  isLoading: boolean;
  error: Error | null;
}

// API 응답 데이터 타입 정의
interface ReligionTypeResponse {
  religion_code?: string;     // 기존 예상 구조
  code?: string;              // 실제 구조일 가능성
  display_name: string;
  sort_order: number;
  is_active: boolean;
}

export const useReligionOptions = (): ReligionData => {
  const [religionData, setReligionData] = useState<ReligionOption[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    const loadReligionOptions = async () => {
      try {
        setIsLoading(true);
        setError(null);

        console.log('🙏 종교 정보 로딩 시작...');

        const religionData = await getReligionTypes();
        
        console.log('🙏 종교 API 응답:', religionData);

        // 종교 데이터 변환 (유연한 구조 처리)
        const transformedReligionOptions: ReligionOption[] = (religionData as ReligionTypeResponse[])
          .filter((item: ReligionTypeResponse) => item.is_active)
          .sort((a: ReligionTypeResponse, b: ReligionTypeResponse) => a.sort_order - b.sort_order)
          .map((item: ReligionTypeResponse) => {
            // religion_code 또는 code 중 존재하는 것 사용
            const codeValue = item.religion_code || item.code || `REL_${item.sort_order}`;
            return {
              display: item.display_name,
              value: codeValue,
              code: codeValue
            };
          });

        setReligionData(transformedReligionOptions);
        
        console.log('🙏 변환된 종교 옵션:', transformedReligionOptions);

      } catch (err) {
        console.error('종교 정보 로딩 실패:', err);
        setError(err as Error);
        
        // 에러 발생 시 기본 옵션 제공
        setReligionData([
          { display: '없음', value: 'NONE', code: 'NONE' },
          { display: '기독교', value: 'CHRISTIAN', code: 'CHRISTIAN' },
          { display: '천주교', value: 'CATHOLIC', code: 'CATHOLIC' },
          { display: '불교', value: 'BUDDHIST', code: 'BUDDHIST' },
          { display: '기타', value: 'OTHER', code: 'OTHER' }
        ]);
      } finally {
        setIsLoading(false);
      }
    };

    loadReligionOptions();
  }, []);

  return {
    religionData,
    isLoading,
    error
  };
}; 