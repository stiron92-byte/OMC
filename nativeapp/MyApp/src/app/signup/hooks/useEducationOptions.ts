// src/app/signup/hooks/useEducationOptions.ts - 학력 옵션 관리
import { useState, useEffect } from 'react';
import { getEducationLevels } from '../services/signupApi';

interface EducationOption {
  display: string;
  value: string;
  code: string;
}

interface EducationData {
  educationOptions: EducationOption[];
  isLoading: boolean;
  error: Error | null;
}

// API 응답 데이터 타입 정의
interface EducationLevelResponse {
  education_code: string;
  display_name: string;
  sort_order: number;
  is_active: boolean;
}

export const useEducationOptions = (): EducationData => {
  const [educationOptions, setEducationOptions] = useState<EducationOption[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    const loadEducationOptions = async () => {
      try {
        setIsLoading(true);
        setError(null);

        console.log('🎓 학력 정보 로딩 시작...');

        const educationData = await getEducationLevels();
        
        console.log('🎓 학력 API 응답:', educationData);

        // 학력 데이터 변환
        const transformedEducationOptions: EducationOption[] = (educationData as EducationLevelResponse[])
          .filter((item: EducationLevelResponse) => item.is_active)
          .sort((a: EducationLevelResponse, b: EducationLevelResponse) => a.sort_order - b.sort_order)
          .map((item: EducationLevelResponse) => ({
            display: item.display_name,
            value: item.education_code,
            code: item.education_code
          }));

        setEducationOptions(transformedEducationOptions);
        
        console.log('🎓 변환된 학력 옵션:', transformedEducationOptions);

      } catch (err) {
        console.error('학력 정보 로딩 실패:', err);
        setError(err as Error);
        
        // 에러 발생 시 기본 옵션 제공
        setEducationOptions([
          { display: '고등학교 졸업', value: 'E01', code: 'E01' },
          { display: '전문대 졸업', value: 'E02', code: 'E02' },
          { display: '대학교 졸업', value: 'E03', code: 'E03' },
          { display: '대학원 졸업', value: 'E04', code: 'E04' }
        ]);
      } finally {
        setIsLoading(false);
      }
    };

    loadEducationOptions();
  }, []);

  return {
    educationOptions,
    isLoading,
    error
  };
}; 