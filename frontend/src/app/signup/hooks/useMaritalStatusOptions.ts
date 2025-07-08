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

export const useMaritalStatusOptions = () => {
  const [maritalStatusData, setMaritalStatusData] = useState<Array<{ display: string; value: string }>>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // 백업용 하드코딩 데이터 (API 실패 시 사용)
  const fallbackMaritalStatusData: Array<{ display: string; value: string }> = [
    { display: '미혼', value: 'SINGLE' },
    { display: '이혼', value: 'DIVORCED' },
    { display: '사별', value: 'WIDOWED' },
    { display: '기타', value: 'OTHER' }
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
            .map((maritalStatus: ApiMaritalStatusItem) => ({
              display: maritalStatus.display_name,
              value: maritalStatus.status_code
            }))
            .sort((a, b) => {
              // 기본 정렬 순서 적용
              const order = ['SINGLE', 'DIVORCED', 'WIDOWED', 'OTHER'];
              return order.indexOf(a.value) - order.indexOf(b.value);
            });
          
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