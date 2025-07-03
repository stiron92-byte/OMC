'use client'
import { useState, useEffect } from 'react';
import { getMaritalStatusTypes } from '../api/masterData';

// API 응답 타입 정의 (실제 API 응답 구조)
interface ApiMaritalStatusItem {
  status_code: string;
  display_name: string;
  is_active: boolean;
  sort_order: number;
}

// 내부 사용 타입 정의
interface MaritalStatusItem {
  marital_status_code: string;
  display_name: string;
  is_active: boolean;
  sort_order: number;
}

export const useMaritalStatusOptions = () => {
  const [maritalStatusData, setMaritalStatusData] = useState<MaritalStatusItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // 백업용 하드코딩 데이터 (API 실패 시 사용)
  const fallbackMaritalStatusData: MaritalStatusItem[] = [
    { marital_status_code: 'SINGLE', display_name: '미혼', is_active: true, sort_order: 1 },
    { marital_status_code: 'DIVORCED', display_name: '이혼', is_active: true, sort_order: 2 },
    { marital_status_code: 'WIDOWED', display_name: '사별', is_active: true, sort_order: 3 },
    { marital_status_code: 'OTHER', display_name: '기타', is_active: true, sort_order: 4 }
  ];

  useEffect(() => {
    const fetchMaritalStatusData = async () => {
      try {
        setIsLoading(true);
        setError(null);
        
        console.log('💒 결혼경험 정보 API 호출 시작...');
        
        // API에서 결혼경험 데이터 가져오기
        const maritalStatusData = await getMaritalStatusTypes();
        console.log('💒 원본 API 응답:', maritalStatusData);
        console.log('💒 응답 타입:', typeof maritalStatusData);
        console.log('💒 배열 여부:', Array.isArray(maritalStatusData));
        
        if (Array.isArray(maritalStatusData)) {
          console.log('💒 첫 번째 아이템:', maritalStatusData[0]);
          console.log('💒 첫 번째 아이템 키들:', maritalStatusData[0] ? Object.keys(maritalStatusData[0]) : 'undefined');
          
          // 활성화된 결혼경험만 필터링하고 정렬
          const activeMaritalStatus = maritalStatusData
            .filter((maritalStatus: ApiMaritalStatusItem) => {
              // 다양한 필드명 패턴 지원
              const isActive = maritalStatus.is_active || true;
              return isActive;
            })
            .map((maritalStatus: ApiMaritalStatusItem): MaritalStatusItem => {
              // 필드명 정규화
              return {
                marital_status_code: maritalStatus.status_code,
                display_name: maritalStatus.display_name,
                is_active: maritalStatus.is_active,
                sort_order: maritalStatus.sort_order
              };
            })
            .sort((a: MaritalStatusItem, b: MaritalStatusItem) => a.sort_order - b.sort_order);
          
          console.log('✅ 정규화된 결혼경험 데이터:', activeMaritalStatus);
          
          // 데이터가 비어있으면 백업 데이터 사용
          if (activeMaritalStatus.length === 0) {
            console.warn('⚠️ API에서 받은 결혼경험 데이터가 비어있음, 백업 데이터 사용');
            setMaritalStatusData(fallbackMaritalStatusData);
          } else {
            setMaritalStatusData(activeMaritalStatus);
          }
          
        } else {
          console.warn('⚠️ API 응답이 배열이 아님:', maritalStatusData);
          setMaritalStatusData(fallbackMaritalStatusData);
        }
        
      } catch (error) {
        console.error('❌ 결혼경험 정보 API 호출 실패:', error);
        setError(error instanceof Error ? error.message : '결혼경험 데이터를 불러오는데 실패했습니다.');
        
        // API 실패 시 백업 데이터 사용
        console.log('🔄 백업 결혼경험 데이터 사용');
        setMaritalStatusData(fallbackMaritalStatusData);
        
      } finally {
        setIsLoading(false);
      }
    };

    fetchMaritalStatusData();
  }, []);

  return {
    maritalStatusData,
    isLoading,
    error,
  };
}; 