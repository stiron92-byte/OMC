// src/app/signup/hooks/useHeightWeightData.ts - 키/몸무게 데이터 관리
import { useState, useEffect } from 'react';
import { getHeightRanges, getWeightRanges } from '../services/signupApi';

interface HeightWeightItem {
  display: string;
  value: string;
  code?: string;
}

interface HeightWeightData {
  heightOptions: HeightWeightItem[];
  weightOptions: HeightWeightItem[];
  isLoading: boolean;
  error: Error | null;
}

// API 응답 데이터 타입 정의
interface HeightRangeResponse {
  height_code: string;
  display_name: string;
  min_height?: number;
  max_height?: number;
  sort_order: number;
  is_active: boolean;
}

interface WeightRangeResponse {
  weight_code: string;
  display_name: string;
  min_weight?: number;
  max_weight?: number;
  sort_order: number;
  is_active: boolean;
}

export const useHeightWeightData = (): HeightWeightData => {
  const [heightOptions, setHeightOptions] = useState<HeightWeightItem[]>([]);
  const [weightOptions, setWeightOptions] = useState<HeightWeightItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    const fetchHeightWeightData = async () => {
      try {
        setIsLoading(true);
        setError(null);

        // 키와 몸무게 데이터를 병렬로 가져오기
        const [heightData, weightData] = await Promise.all([
          getHeightRanges(),
          getWeightRanges()
        ]);

        console.log('📏 키 범위 API 응답:', heightData);
        console.log('⚖️ 몸무게 범위 API 응답:', weightData);

        // 키 데이터 변환
        const transformedHeightOptions: HeightWeightItem[] = (heightData as HeightRangeResponse[])
          .filter((item: HeightRangeResponse) => item.is_active)
          .sort((a: HeightRangeResponse, b: HeightRangeResponse) => a.sort_order - b.sort_order)
          .map((item: HeightRangeResponse) => ({
            display: item.display_name,
            value: item.height_code,
            code: item.height_code
          }));

        // 몸무게 데이터 변환
        const transformedWeightOptions: HeightWeightItem[] = (weightData as WeightRangeResponse[])
          .filter((item: WeightRangeResponse) => item.is_active)
          .sort((a: WeightRangeResponse, b: WeightRangeResponse) => a.sort_order - b.sort_order)
          .map((item: WeightRangeResponse) => ({
            display: item.display_name,
            value: item.weight_code,
            code: item.weight_code
          }));

        setHeightOptions(transformedHeightOptions);
        setWeightOptions(transformedWeightOptions);

        console.log('📏 변환된 키 옵션:', transformedHeightOptions);
        console.log('⚖️ 변환된 몸무게 옵션:', transformedWeightOptions);

      } catch (err) {
        console.error('키/몸무게 데이터 로딩 실패:', err);
        setError(err as Error);
        
        // 에러 발생 시 기본 옵션 제공 (실제 API 응답 형태에 맞게)
        setHeightOptions([
          { display: '150cm 이하', value: 'H01', code: 'H01' },
          { display: '151~160cm', value: 'H02', code: 'H02' },
          { display: '161~170cm', value: 'H03', code: 'H03' },
          { display: '171~180cm', value: 'H04', code: 'H04' },
          { display: '181~190cm', value: 'H05', code: 'H05' },
          { display: '191cm 이상', value: 'H06', code: 'H06' }
        ]);
        
        setWeightOptions([
          { display: '50kg 이하', value: 'W01', code: 'W01' },
          { display: '51~60kg', value: 'W02', code: 'W02' },
          { display: '61~70kg', value: 'W03', code: 'W03' },
          { display: '71~80kg', value: 'W04', code: 'W04' },
          { display: '81~90kg', value: 'W05', code: 'W05' },
          { display: '91kg 이상', value: 'W06', code: 'W06' }
        ]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchHeightWeightData();
  }, []);

  return {
    heightOptions,
    weightOptions,
    isLoading,
    error
  };
}; 