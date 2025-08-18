// src/app/signup/hooks/useDrinkingOptions.ts - 음주 옵션 관리
import { useState, useEffect } from 'react';
import { getDrinkingTypes } from '../services/signupApi';

interface DrinkingOption {
  display: string;
  value: string;
  code: string;
}

interface DrinkingData {
  drinkingData: DrinkingOption[];
  isLoading: boolean;
  error: Error | null;
}

// API 응답 데이터 타입 정의
interface DrinkingTypeResponse {
  drinking_code: string;
  display_name: string;
  sort_order: number;
  is_active: boolean;
}

export const useDrinkingOptions = (): DrinkingData => {
  const [drinkingData, setDrinkingData] = useState<DrinkingOption[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    const loadDrinkingOptions = async () => {
      try {
        setIsLoading(true);
        setError(null);

        console.log('🍷 음주 정보 로딩 시작...');

        const drinkingData = await getDrinkingTypes();
        
        console.log('🍷 음주 API 응답:', drinkingData);

        // 음주 데이터 변환
        const transformedDrinkingOptions: DrinkingOption[] = (drinkingData as DrinkingTypeResponse[])
          .filter((item: DrinkingTypeResponse) => item.is_active)
          .sort((a: DrinkingTypeResponse, b: DrinkingTypeResponse) => a.sort_order - b.sort_order)
          .map((item: DrinkingTypeResponse) => ({
            display: item.display_name,
            value: item.drinking_code,
            code: item.drinking_code
          }));

        setDrinkingData(transformedDrinkingOptions);
        
        console.log('🍷 변환된 음주 옵션:', transformedDrinkingOptions);

      } catch (err) {
        console.error('음주 정보 로딩 실패:', err);
        setError(err as Error);
        
        // 에러 발생 시 기본 옵션 제공
        setDrinkingData([
          { display: '안함', value: 'DR01', code: 'DR01' },
          { display: '가끔', value: 'DR02', code: 'DR02' },
          { display: '자주', value: 'DR03', code: 'DR03' }
        ]);
      } finally {
        setIsLoading(false);
      }
    };

    loadDrinkingOptions();
  }, []);

  return {
    drinkingData,
    isLoading,
    error
  };
}; 