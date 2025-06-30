'use client'
import { useState, useEffect } from 'react';
import { getChildrenStatusTypes } from '../api/location';

// API 응답 타입 정의
interface ChildrenStatusItem {
  children_status_code: string;
  display_name: string;
  is_active: boolean;
  sort_order: number;
}

export const useChildrenStatusOptions = () => {
  const [childrenStatusOptions, setChildrenStatusOptions] = useState<string[]>([]);
  const [childrenStatusCodes, setChildrenStatusCodes] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // 백업용 하드코딩 데이터 (API 실패 시 사용)
  const fallbackChildrenStatusOptions = [
    '없음',
    '1명',
    '2명',
    '3명',
    '4명 이상'
  ];

  useEffect(() => {
    const fetchChildrenStatusData = async () => {
      try {
        setIsLoading(true);
        setError(null);
        
        console.log('👶 자녀여부 옵션 데이터 로딩 시작...');
        
        // API에서 자녀여부 데이터 가져오기
        const childrenStatusData = await getChildrenStatusTypes();
        console.log('childrenStatusData', childrenStatusData);
        
        if (Array.isArray(childrenStatusData)) {
          // 활성화된 자녀여부만 필터링하고 정렬
          const activeChildrenStatus = childrenStatusData
            .filter((childrenStatus: ChildrenStatusItem) => childrenStatus.is_active)
            .sort((a: ChildrenStatusItem, b: ChildrenStatusItem) => a.sort_order - b.sort_order);
          
          console.log('✅ 활성화된 자녀여부 데이터:', activeChildrenStatus);
          
          // childrenStatusOptions와 childrenStatusCodes 매핑 생성
          const optionsList: string[] = [];
          const codeMap: Record<string, string> = {};
          
          activeChildrenStatus.forEach((childrenStatus: ChildrenStatusItem) => {
            const displayName = childrenStatus.display_name;
            const childrenStatusCode = childrenStatus.children_status_code;
            
            optionsList.push(displayName);
            codeMap[displayName] = childrenStatusCode;
          });
          
          console.log('👶 자녀여부 매핑 완료:', { optionsList, codeMap });
          
          setChildrenStatusOptions(optionsList);
          setChildrenStatusCodes(codeMap);
          
        } else {
          console.warn('⚠️ API 응답이 배열이 아님:', childrenStatusData);
          setChildrenStatusOptions(fallbackChildrenStatusOptions);
        }
        
      } catch (error) {
        console.error('❌ 자녀여부 옵션 데이터 로딩 실패:', error);
        setError(error instanceof Error ? error.message : '자녀여부 데이터를 불러오는데 실패했습니다.');
        
        // API 실패 시 백업 데이터 사용
        console.log('🔄 백업 자녀여부 데이터 사용');
        setChildrenStatusOptions(fallbackChildrenStatusOptions);
        
      } finally {
        setIsLoading(false);
      }
    };

    fetchChildrenStatusData();
  }, []);

  return {
    childrenStatusOptions,
    childrenStatusCodes,
    isLoading,
    error,
  };
}; 