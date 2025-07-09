'use client'
import { useState, useEffect } from 'react';
import { getEducationLevels } from '../api/masterData';

// API 응답 타입 정의
interface EducationItem {
  education_code: string;
  display_name: string;
  is_active: boolean;
  sort_order: number;
}

export const useEducationOptions = () => {
  const [educationOptions, setEducationOptions] = useState<Array<{ display: string; value: string }>>([]);
  const [educationCodes, setEducationCodes] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // 백업용 하드코딩 데이터 (API 실패 시 사용)
  const fallbackEducationOptions = [
    { display: '없음', value: 'NONE' },
    { display: '초졸', value: 'ELEMENTARY' },
    { display: '중졸', value: 'MIDDLE' },
    { display: '고졸', value: 'HIGH' },
    { display: '대학(2,3년) 재학', value: 'COLLEGE_ATTENDING' },
    { display: '대학(2,3년) 졸업', value: 'COLLEGE_GRADUATE' },
    { display: '대학(4년) 재학', value: 'UNIVERSITY_ATTENDING' },
    { display: '대학(4년) 졸업', value: 'UNIVERSITY_GRADUATE' },
    { display: '대학원 재학', value: 'GRADUATE_ATTENDING' },
    { display: '대학원 졸업', value: 'GRADUATE_GRADUATE' }
  ];

  useEffect(() => {
    const fetchEducationData = async () => {
      try {
        setIsLoading(true);
        setError(null);
        
        console.log('🎓 학력 옵션 데이터 로딩 시작...');
        
        // API에서 학력 데이터 가져오기
        const educationData = await getEducationLevels();
        console.log('educationData', educationData);
        
        if (Array.isArray(educationData)) {
          // 활성화된 학력만 필터링하고 정렬
          const activeEducations = educationData
            .filter((education: EducationItem) => education.is_active)
            .sort((a: EducationItem, b: EducationItem) => a.sort_order - b.sort_order);
          
          console.log('✅ 활성화된 학력 데이터:', activeEducations);
          
          // educationOptions와 educationCodes 매핑 생성
          const optionsList: Array<{ display: string; value: string }> = [];
          const codeMap: Record<string, string> = {};
          
          activeEducations.forEach((education: EducationItem) => {
            const displayName = education.display_name;
            const educationCode = education.education_code;
            
            optionsList.push({ display: displayName, value: educationCode });
            codeMap[displayName] = educationCode;
          });
          
          console.log('🎓 학력 매핑 완료:', { optionsList, codeMap });
          
          setEducationOptions(optionsList);
          setEducationCodes(codeMap);
          
        } else {
          console.warn('⚠️ API 응답이 배열이 아님:', educationData);
          setEducationOptions(fallbackEducationOptions);
        }
        
      } catch (error) {
        console.error('❌ 학력 옵션 데이터 로딩 실패:', error);
        setError(error instanceof Error ? error.message : '학력 데이터를 불러오는데 실패했습니다.');
        
        // API 실패 시 백업 데이터 사용
        console.log('🔄 백업 학력 데이터 사용');
        setEducationOptions(fallbackEducationOptions);
        
      } finally {
        setIsLoading(false);
      }
    };

    fetchEducationData();
  }, []);

  return {
    educationOptions,
    educationCodes,
    isLoading,
    error,
  };
}; 