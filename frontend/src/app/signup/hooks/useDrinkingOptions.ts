'use client'
import { useState, useEffect } from 'react';
import { getDrinkingTypes } from '../api/masterData';

// API 응답 타입 정의 (실제 API 응답 구조)
interface ApiDrinkingItem {
  drinking_code: string;
  display_name: string;
  is_active: boolean;
  sort_order: number;
}

// 내부 사용 타입 정의
interface DrinkingItem {
  drinking_code: string;
  display_name: string;
  is_active: boolean;
  sort_order: number;
}

export const useDrinkingOptions = () => {
  const [drinkingData, setDrinkingData] = useState<DrinkingItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // 백업용 하드코딩 데이터 (API 실패 시 사용)
  const fallbackDrinkingData: DrinkingItem[] = [
    { drinking_code: 'NEVER', display_name: '금주', is_active: true, sort_order: 1 },
    { drinking_code: 'OCCASIONAL', display_name: '가끔', is_active: true, sort_order: 2 },
    { drinking_code: 'SOCIAL', display_name: '사교적', is_active: true, sort_order: 3 },
    { drinking_code: 'REGULAR', display_name: '자주', is_active: true, sort_order: 4 }
  ];

  useEffect(() => {
    const fetchDrinkingData = async () => {
      try {
        setIsLoading(true);
        setError(null);
        
        console.log('🍺 음주 정보 API 호출 시작...');
        
        // API에서 음주 데이터 가져오기
        const drinkingData = await getDrinkingTypes();
        console.log('drinkingData', drinkingData);
        
        if (Array.isArray(drinkingData)) {
          // 활성화된 음주만 필터링하고 정렬
          const activeDrinking = drinkingData
            .filter((drinking: ApiDrinkingItem) => drinking.is_active)
            .map((drinking: ApiDrinkingItem): DrinkingItem => {
              return {
                drinking_code: drinking.drinking_code,
                display_name: drinking.display_name,
                is_active: drinking.is_active,
                sort_order: drinking.sort_order
              };
            })
            .sort((a: DrinkingItem, b: DrinkingItem) => a.sort_order - b.sort_order);
          
          console.log('✅ 활성화된 음주 데이터:', activeDrinking);
          
          // 데이터가 비어있으면 백업 데이터 사용
          if (activeDrinking.length === 0) {
            console.warn('⚠️ API에서 받은 음주 데이터가 비어있음, 백업 데이터 사용');
            setDrinkingData(fallbackDrinkingData);
          } else {
            setDrinkingData(activeDrinking);
          }
          
        } else {
          console.warn('⚠️ API 응답이 배열이 아님:', drinkingData);
          setDrinkingData(fallbackDrinkingData);
        }
        
      } catch (error) {
        console.error('❌ 음주 정보 API 호출 실패:', error);
        setError(error instanceof Error ? error.message : '음주 데이터를 불러오는데 실패했습니다.');
        
        // API 실패 시 백업 데이터 사용
        console.log('🔄 백업 음주 데이터 사용');
        setDrinkingData(fallbackDrinkingData);
        
      } finally {
        setIsLoading(false);
      }
    };

    fetchDrinkingData();
  }, []);

  return {
    drinkingData,
    isLoading,
    error,
  };
}; 