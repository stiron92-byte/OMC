// src/app/signup/hooks/useChildrenStatusOptions.ts - 자녀여부 옵션 관리
import { useState, useEffect } from 'react';
import { getChildrenStatusTypes } from '../services/signupApi';

interface ChildrenStatusOption {
  display: string;
  value: string;
  code: string;
}

interface ChildrenStatusData {
  childrenStatusData: ChildrenStatusOption[];
  isLoading: boolean;
  error: Error | null;
}

// API 응답 데이터 타입 정의
interface ChildrenStatusTypeResponse {
  children_code: string;      // children_status_code가 아닌 children_code
  display_name: string;
  sort_order: number;
  is_active: boolean;
}

export const useChildrenStatusOptions = (): ChildrenStatusData => {
  const [childrenStatusData, setChildrenStatusData] = useState<ChildrenStatusOption[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    const loadChildrenStatusOptions = async () => {
      try {
        setIsLoading(true);
        setError(null);

        console.log('👶 자녀여부 정보 로딩 시작...');

        const childrenStatusData = await getChildrenStatusTypes();
        
        console.log('👶 자녀여부 API 응답:', childrenStatusData);

        // 자녀여부 데이터 변환 (실제 API 구조에 맞춰 수정)
        const transformedChildrenStatusOptions: ChildrenStatusOption[] = (childrenStatusData as ChildrenStatusTypeResponse[])
          .filter((item: ChildrenStatusTypeResponse) => item.is_active)
          .sort((a: ChildrenStatusTypeResponse, b: ChildrenStatusTypeResponse) => a.sort_order - b.sort_order)
          .map((item: ChildrenStatusTypeResponse) => ({
            display: item.display_name,
            value: item.children_code,    // children_code를 value로 사용
            code: item.children_code      // children_code를 code로 사용
          }));

        setChildrenStatusData(transformedChildrenStatusOptions);
        
        console.log('👶 변환된 자녀여부 옵션:', transformedChildrenStatusOptions);

      } catch (err) {
        console.error('자녀여부 정보 로딩 실패:', err);
        setError(err as Error);
        
        // 에러 발생 시 기본 옵션 제공 (실제 API 구조에 맞춘 기본값)
        setChildrenStatusData([
          { display: '자녀 없음', value: 'NO_CHILDREN', code: 'NO_CHILDREN' },
          { display: '자녀 있음', value: 'HAS_CHILDREN', code: 'HAS_CHILDREN' },
          { display: '자녀 있음 (동거 중)', value: 'LIVES_TOGETHER', code: 'LIVES_TOGETHER' },
          { display: '자녀 있음 (별거 중)', value: 'LIVES_SEPARATE', code: 'LIVES_SEPARATE' },
          { display: '자녀 희망', value: 'WANTS_CHILDREN', code: 'WANTS_CHILDREN' },
          { display: '자녀 희망 안 함', value: 'DOES_NOT_WANT', code: 'DOES_NOT_WANT' },
          { display: '미정', value: 'UNDECIDED', code: 'UNDECIDED' }
        ]);
      } finally {
        setIsLoading(false);
      }
    };

    loadChildrenStatusOptions();
  }, []);

  return {
    childrenStatusData,
    isLoading,
    error
  };
}; 