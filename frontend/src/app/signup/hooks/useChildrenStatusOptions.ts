'use client'
import { useState, useEffect } from 'react';
import { getChildrenStatusTypes } from '../api/masterData';

// API 응답 타입 정의 (실제 API 응답 구조)
interface ApiChildrenStatusItem {
  children_code: string;
  display_name: string;
  is_active: boolean;
  sort_order: number;
}

export const useChildrenStatusOptions = () => {
  const [childrenStatusData, setChildrenStatusData] = useState<Array<{ display: string; value: string }>>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // 백업용 하드코딩 데이터 (API 실패 시 사용)
  const fallbackChildrenStatusData: Array<{ display: string; value: string }> = [
    { display: '없음', value: 'NONE' },
    { display: '1명', value: 'ONE' },
    { display: '2명', value: 'TWO' },
    { display: '3명', value: 'THREE' },
    { display: '4명 이상', value: 'FOUR_OR_MORE' }
  ];

  useEffect(() => {
    const fetchChildrenStatusData = async () => {
      try {
        setIsLoading(true);
        setError(null);
        
        console.log('👶 자녀여부 정보 API 호출 시작...');
        
        // API에서 자녀여부 데이터 가져오기
        const childrenStatusData = await getChildrenStatusTypes();
        console.log('childrenStatusData', childrenStatusData);
        
        if (Array.isArray(childrenStatusData)) {
          // 활성화된 자녀여부만 필터링하고 정렬
          const activeChildrenStatus = childrenStatusData
            .filter((childrenStatus: ApiChildrenStatusItem) => childrenStatus.is_active)
            .map((childrenStatus: ApiChildrenStatusItem) => ({
              display: childrenStatus.display_name,
              value: childrenStatus.children_code
            }))
            .sort((a, b) => {
              // 기본 정렬 순서 적용
              const order = ['NONE', 'ONE', 'TWO', 'THREE', 'FOUR_OR_MORE'];
              return order.indexOf(a.value) - order.indexOf(b.value);
            });
          
          console.log('✅ 활성화된 자녀여부 데이터:', activeChildrenStatus);
          
          // 데이터가 비어있으면 백업 데이터 사용
          if (activeChildrenStatus.length === 0) {
            console.warn('⚠️ API에서 받은 자녀여부 데이터가 비어있음, 백업 데이터 사용');
            setChildrenStatusData(fallbackChildrenStatusData);
          } else {
            setChildrenStatusData(activeChildrenStatus);
          }
          
        } else {
          console.warn('⚠️ API 응답이 배열이 아님:', childrenStatusData);
          setChildrenStatusData(fallbackChildrenStatusData);
        }
        
      } catch (error) {
        console.error('❌ 자녀여부 정보 API 호출 실패:', error);
        setError(error instanceof Error ? error.message : '자녀여부 데이터를 불러오는데 실패했습니다.');
        
        // API 실패 시 백업 데이터 사용
        console.log('🔄 백업 자녀여부 데이터 사용');
        setChildrenStatusData(fallbackChildrenStatusData);
        
      } finally {
        setIsLoading(false);
      }
    };

    fetchChildrenStatusData();
  }, []);

  return {
    childrenStatusData,
    isLoading,
    error,
  };
}; 