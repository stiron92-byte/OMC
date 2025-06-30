'use client'
import { useState, useEffect } from 'react';
import { getMaritalStatusTypes } from '../api/location';

// API 응답 타입 정의
interface MaritalStatusItem {
  marital_status_code: string;
  display_name: string;
  is_active: boolean;
  sort_order: number;
}

export const useMaritalStatusOptions = () => {
  const [maritalStatusOptions, setMaritalStatusOptions] = useState<string[]>([]);
  const [maritalStatusCodes, setMaritalStatusCodes] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // 백업용 하드코딩 데이터 (API 실패 시 사용)
  const fallbackMaritalStatusOptions = [
    '미혼',
    '이혼',
    '사별',
    '기타'
  ];

  useEffect(() => {
    const fetchMaritalStatusData = async () => {
      try {
        setIsLoading(true);
        setError(null);
        
        console.log('💒 결혼경험 옵션 데이터 로딩 시작...');
        
        // API에서 결혼경험 데이터 가져오기
        const maritalStatusData = await getMaritalStatusTypes();
        console.log('maritalStatusData', maritalStatusData);
        
        if (Array.isArray(maritalStatusData)) {
          // 활성화된 결혼경험만 필터링하고 정렬
          const activeMaritalStatus = maritalStatusData
            .filter((maritalStatus: MaritalStatusItem) => maritalStatus.is_active)
            .sort((a: MaritalStatusItem, b: MaritalStatusItem) => a.sort_order - b.sort_order);
          
          console.log('✅ 활성화된 결혼경험 데이터:', activeMaritalStatus);
          
          // maritalStatusOptions와 maritalStatusCodes 매핑 생성
          const optionsList: string[] = [];
          const codeMap: Record<string, string> = {};
          
          activeMaritalStatus.forEach((maritalStatus: MaritalStatusItem) => {
            const displayName = maritalStatus.display_name;
            const maritalStatusCode = maritalStatus.marital_status_code;
            
            optionsList.push(displayName);
            codeMap[displayName] = maritalStatusCode;
          });
          
          console.log('💒 결혼경험 매핑 완료:', { optionsList, codeMap });
          
          setMaritalStatusOptions(optionsList);
          setMaritalStatusCodes(codeMap);
          
        } else {
          console.warn('⚠️ API 응답이 배열이 아님:', maritalStatusData);
          setMaritalStatusOptions(fallbackMaritalStatusOptions);
        }
        
      } catch (error) {
        console.error('❌ 결혼경험 옵션 데이터 로딩 실패:', error);
        setError(error instanceof Error ? error.message : '결혼경험 데이터를 불러오는데 실패했습니다.');
        
        // API 실패 시 백업 데이터 사용
        console.log('🔄 백업 결혼경험 데이터 사용');
        setMaritalStatusOptions(fallbackMaritalStatusOptions);
        
      } finally {
        setIsLoading(false);
      }
    };

    fetchMaritalStatusData();
  }, []);

  return {
    maritalStatusOptions,
    maritalStatusCodes,
    isLoading,
    error,
  };
}; 