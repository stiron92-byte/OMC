'use client'
import { useState, useEffect } from 'react';
import { getReligionTypes } from '../api/location';

// API 응답 타입 정의
interface ReligionItem {
  religion_code: string;
  display_name: string;
  is_active: boolean;
  sort_order: number;
}

export const useReligionOptions = () => {
  const [religionOptions, setReligionOptions] = useState<string[]>([]);
  const [religionCodes, setReligionCodes] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // 백업용 하드코딩 데이터 (API 실패 시 사용)
  const fallbackReligionOptions = [
    '무교',
    '기독교',
    '천주교',
    '불교',
    '기타'
  ];

  useEffect(() => {
    const fetchReligionData = async () => {
      try {
        setIsLoading(true);
        setError(null);
        
        console.log('🙏 종교 옵션 데이터 로딩 시작...');
        
        // API에서 종교 데이터 가져오기
        const religionData = await getReligionTypes();
        console.log('religionData', religionData);
        
        if (Array.isArray(religionData)) {
          // 활성화된 종교만 필터링하고 정렬 (is_active가 true인 것만)
          const activeReligions = religionData
            .filter((religion: ReligionItem) => religion.is_active === true)
            .sort((a: ReligionItem, b: ReligionItem) => a.sort_order - b.sort_order);
          
          console.log('✅ 활성화된 종교 데이터:', activeReligions);
          
          // religionOptions와 religionCodes 매핑 생성
          const optionsList: string[] = [];
          const codeMap: Record<string, string> = {};
          
          activeReligions.forEach((religion: ReligionItem) => {
            const displayName = religion.display_name;
            const religionCode = religion.religion_code;
            
            optionsList.push(displayName);
            codeMap[displayName] = religionCode;
          });
          
          console.log('🙏 종교 매핑 완료:', { optionsList, codeMap });
          
          setReligionOptions(optionsList);
          setReligionCodes(codeMap);
          
        } else {
          console.warn('⚠️ API 응답이 배열이 아님:', religionData);
          setReligionOptions(fallbackReligionOptions);
        }
        
      } catch (error) {
        console.error('❌ 종교 옵션 데이터 로딩 실패:', error);
        setError(error instanceof Error ? error.message : '종교 데이터를 불러오는데 실패했습니다.');
        
        // API 실패 시 백업 데이터 사용
        console.log('🔄 백업 종교 데이터 사용');
        setReligionOptions(fallbackReligionOptions);
        
      } finally {
        setIsLoading(false);
      }
    };

    fetchReligionData();
  }, []);

  return {
    religionOptions,
    religionCodes,
    isLoading,
    error,
  };
}; 