// src/app/signup/hooks/useIncomeOptions.ts - 연소득 옵션 관리
import { useState, useEffect } from 'react';
import { getIncomeLevels } from '../services/signupApi';

interface IncomeOption {
  display: string;
  value: string;
  code: string;
}

interface IncomeData {
  incomeOptions: IncomeOption[];
  isLoading: boolean;
  error: Error | null;
}

// API 응답 데이터 타입 정의
interface IncomeLevelResponse {
  income_code: string;
  display_name: string;
  sort_order: number;
  is_active: boolean;
}

export const useIncomeOptions = (): IncomeData => {
  const [incomeOptions, setIncomeOptions] = useState<IncomeOption[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    const loadIncomeOptions = async () => {
      try {
        setIsLoading(true);
        setError(null);

        console.log('💰 연소득 정보 로딩 시작...');

        const incomeData = await getIncomeLevels();
        
        console.log('💰 연소득 API 응답:', incomeData);

        // 연소득 데이터 변환
        const transformedIncomeOptions: IncomeOption[] = (incomeData as IncomeLevelResponse[])
          .filter((item: IncomeLevelResponse) => item.is_active)
          .sort((a: IncomeLevelResponse, b: IncomeLevelResponse) => a.sort_order - b.sort_order)
          .map((item: IncomeLevelResponse) => ({
            display: item.display_name,
            value: item.income_code,
            code: item.income_code
          }));

        setIncomeOptions(transformedIncomeOptions);
        
        console.log('💰 변환된 연소득 옵션:', transformedIncomeOptions);

      } catch (err) {
        console.error('연소득 정보 로딩 실패:', err);
        setError(err as Error);
        
        // 에러 발생 시 기본 옵션 제공
        setIncomeOptions([
          { display: '2000만원 미만', value: 'I01', code: 'I01' },
          { display: '2000만원 이상 4000만원 미만', value: 'I02', code: 'I02' },
          { display: '4000만원 이상 6000만원 미만', value: 'I03', code: 'I03' },
          { display: '6000만원 이상 8000만원 미만', value: 'I04', code: 'I04' },
          { display: '8000만원 이상', value: 'I05', code: 'I05' }
        ]);
      } finally {
        setIsLoading(false);
      }
    };

    loadIncomeOptions();
  }, []);

  return {
    incomeOptions,
    isLoading,
    error
  };
}; 