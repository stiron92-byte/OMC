'use client'
import { useState, useEffect } from 'react';
import { getDrinkingTypes } from '../api/location';

// API 응답 타입 정의
interface DrinkingItem {
  drinking_code: string;
  display_name: string;
  is_active: boolean;
  sort_order: number;
}

export const useDrinkingOptions = () => {
  const [drinkingOptions, setDrinkingOptions] = useState<string[]>([]);
  const [drinkingCodes, setDrinkingCodes] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // 백업용 하드코딩 데이터 (API 실패 시 사용)
  const fallbackDrinkingOptions = [
    '안마심',
    '가끔',
    '자주'
  ];

  useEffect(() => {
    const fetchDrinkingData = async () => {
      try {
        setIsLoading(true);
        setError(null);
        
        console.log('🍷 음주 옵션 데이터 로딩 시작...');
        
        // API에서 음주 데이터 가져오기
        const drinkingData = await getDrinkingTypes();
        console.log('drinkingData', drinkingData);
        
        if (Array.isArray(drinkingData)) {
          // 활성화된 음주만 필터링하고 정렬 (is_active가 true인 것만)
          const activeDrinkings = drinkingData
            .filter((drinking: DrinkingItem) => drinking.is_active === true)
            .sort((a: DrinkingItem, b: DrinkingItem) => a.sort_order - b.sort_order);
          
          console.log('✅ 활성화된 음주 데이터:', activeDrinkings);
          
          // drinkingOptions와 drinkingCodes 매핑 생성
          const optionsList: string[] = [];
          const codeMap: Record<string, string> = {};
          
          activeDrinkings.forEach((drinking: DrinkingItem) => {
            const displayName = drinking.display_name;
            const drinkingCode = drinking.drinking_code;
            
            optionsList.push(displayName);
            codeMap[displayName] = drinkingCode;
          });
          
          console.log('🍷 음주 매핑 완료:', { optionsList, codeMap });
          
          setDrinkingOptions(optionsList);
          setDrinkingCodes(codeMap);
          
        } else {
          console.warn('⚠️ API 응답이 배열이 아님:', drinkingData);
          setDrinkingOptions(fallbackDrinkingOptions);
        }
        
      } catch (error) {
        console.error('❌ 음주 옵션 데이터 로딩 실패:', error);
        setError(error instanceof Error ? error.message : '음주 데이터를 불러오는데 실패했습니다.');
        
        // API 실패 시 백업 데이터 사용
        console.log('🔄 백업 음주 데이터 사용');
        setDrinkingOptions(fallbackDrinkingOptions);
        
      } finally {
        setIsLoading(false);
      }
    };

    fetchDrinkingData();
  }, []);

  return {
    drinkingOptions,
    drinkingCodes,
    isLoading,
    error,
  };
}; 