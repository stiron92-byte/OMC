'use client'
import { useState, useEffect } from 'react';
import { getIncomeLevels } from '../api/masterData';

// API 응답 타입 정의
interface IncomeItem {
  income_code: string;
  display_name: string;
  is_active: boolean;
  sort_order: number;
}

export const useIncomeOptions = () => {
  const [incomeOptions, setIncomeOptions] = useState<Array<{ display: string; value: string }>>([]);
  const [incomeCodes, setIncomeCodes] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // 백업용 하드코딩 데이터 (API 실패 시 사용)
  const fallbackIncomeOptions = [
    { display: '2천만원 미만', value: 'UNDER_20M' },
    { display: '2천만원~3천만원', value: 'BETWEEN_20M_30M' },
    { display: '3천만원~4천만원', value: 'BETWEEN_30M_40M' },
    { display: '4천만원~5천만원', value: 'BETWEEN_40M_50M' },
    { display: '5천만원~6천만원', value: 'BETWEEN_50M_60M' },
    { display: '6천만원~7천만원', value: 'BETWEEN_60M_70M' },
    { display: '7천만원~8천만원', value: 'BETWEEN_70M_80M' },
    { display: '8천만원 이상', value: 'OVER_80M' },
    { display: '비공개', value: 'PRIVATE' }
  ];

  useEffect(() => {
    const fetchIncomeData = async () => {
      try {
        setIsLoading(true);
        setError(null);
        
        console.log('💰 연소득 옵션 데이터 로딩 시작...');
        
        // API에서 연소득 데이터 가져오기
        const incomeData = await getIncomeLevels();
        console.log('incomeData', incomeData);
        
        if (Array.isArray(incomeData)) {
          // 활성화된 연소득만 필터링하고 정렬
          const activeIncomes = incomeData
            .filter((income: IncomeItem) => income.is_active)
            .sort((a: IncomeItem, b: IncomeItem) => a.sort_order - b.sort_order);
          
          console.log('✅ 활성화된 연소득 데이터:', activeIncomes);
          
          // incomeOptions와 incomeCodes 매핑 생성
          const optionsList: Array<{ display: string; value: string }> = [];
          const codeMap: Record<string, string> = {};
          
          activeIncomes.forEach((income: IncomeItem) => {
            const displayName = income.display_name;
            const incomeCode = income.income_code;
            
            optionsList.push({ display: displayName, value: incomeCode });
            codeMap[displayName] = incomeCode;
          });
          
          console.log('💰 연소득 매핑 완료:', { optionsList, codeMap });
          
          setIncomeOptions(optionsList);
          setIncomeCodes(codeMap);
          
        } else {
          console.warn('⚠️ API 응답이 배열이 아님:', incomeData);
          setIncomeOptions(fallbackIncomeOptions);
        }
        
      } catch (error) {
        console.error('❌ 연소득 옵션 데이터 로딩 실패:', error);
        setError(error instanceof Error ? error.message : '연소득 데이터를 불러오는데 실패했습니다.');
        
        // API 실패 시 백업 데이터 사용
        console.log('🔄 백업 연소득 데이터 사용');
        setIncomeOptions(fallbackIncomeOptions);
        
      } finally {
        setIsLoading(false);
      }
    };

    fetchIncomeData();
  }, []);

  return {
    incomeOptions,
    incomeCodes,
    isLoading,
    error,
  };
}; 