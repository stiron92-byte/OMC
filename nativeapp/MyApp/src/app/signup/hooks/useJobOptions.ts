// src/app/signup/hooks/useJobOptions.ts - 직업 옵션 관리 (2단계)
import { useState, useEffect } from 'react';
import { getJobCategories, getSubJobCategories } from '../services/signupApi';

interface JobOption {
  display: string;
  value: string;
  code: string;
  job_id?: string;
}

interface JobData {
  jobOptions: Record<string, JobOption[]>;
  primaryJobs: JobOption[];
  isLoading: boolean;
  error: Error | null;
  getSubJobs: (primaryCode: string) => Promise<JobOption[]>;
}

// API 응답 데이터 타입 정의
interface PrimaryJobResponse {
  job_id: string;
  job_code: string;
  display_name: string;
  sort_order: number;
  is_active: boolean;
}

interface SubJobResponse {
  job_id: string;
  job_code: string;
  display_name: string;
  parent_job_code: string;
  sort_order: number;
  is_active: boolean;
}

export const useJobOptions = (): JobData => {
  const [jobOptions, setJobOptions] = useState<Record<string, JobOption[]>>({});
  const [primaryJobs, setPrimaryJobs] = useState<JobOption[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  // 하위 직업 로드 함수
  const getSubJobs = async (primaryCode: string): Promise<JobOption[]> => {
    try {
      console.log(`💼 하위 직업 로딩 시작... (primary_code: ${primaryCode})`);
      
      const subJobData = await getSubJobCategories(primaryCode);
      
      console.log(`💼 하위 직업 API 응답 (${primaryCode}):`, subJobData);

      // 하위 직업 데이터 변환
      const transformedSubJobs: JobOption[] = (subJobData as SubJobResponse[])
        .filter((item: SubJobResponse) => item.is_active)
        .sort((a: SubJobResponse, b: SubJobResponse) => a.sort_order - b.sort_order)
        .map((item: SubJobResponse) => ({
          display: item.display_name,
          value: item.job_code,
          code: item.job_code,
          job_id: item.job_id
        }));

      console.log(`💼 변환된 하위 직업 옵션 (${primaryCode}):`, transformedSubJobs);

      // 캐시에 저장
      setJobOptions(prev => ({
        ...prev,
        [primaryCode]: transformedSubJobs
      }));

      return transformedSubJobs;
      
    } catch (err) {
      console.error(`하위 직업 정보 로딩 실패 (${primaryCode}):`, err);
      throw err;
    }
  };

  useEffect(() => {
    const loadPrimaryJobs = async () => {
      try {
        setIsLoading(true);
        setError(null);

        console.log('💼 1차 직업군 정보 로딩 시작...');

        const primaryJobData = await getJobCategories();
        
        console.log('💼 1차 직업군 API 응답:', primaryJobData);

        // 1차 직업군 데이터 변환
        const transformedPrimaryJobs: JobOption[] = (primaryJobData as PrimaryJobResponse[])
          .filter((item: PrimaryJobResponse) => item.is_active)
          .sort((a: PrimaryJobResponse, b: PrimaryJobResponse) => a.sort_order - b.sort_order)
          .map((item: PrimaryJobResponse) => ({
            display: item.display_name,
            value: item.job_code,
            code: item.job_code,
            job_id: item.job_id
          }));

        setPrimaryJobs(transformedPrimaryJobs);
        
        console.log('💼 변환된 1차 직업군 옵션:', transformedPrimaryJobs);

      } catch (err) {
        console.error('1차 직업군 정보 로딩 실패:', err);
        setError(err as Error);
        
        // 에러 발생 시 기본 옵션 제공
        setPrimaryJobs([
          { display: '관리직', value: 'J01', code: 'J01', job_id: '1' },
          { display: '전문직', value: 'J02', code: 'J02', job_id: '2' },
          { display: '사무직', value: 'J03', code: 'J03', job_id: '3' },
          { display: '서비스업', value: 'J04', code: 'J04', job_id: '4' },
          { display: '판매직', value: 'J05', code: 'J05', job_id: '5' },
          { display: '기능직', value: 'J06', code: 'J06', job_id: '6' },
          { display: '생산직', value: 'J07', code: 'J07', job_id: '7' },
          { display: '자영업', value: 'J08', code: 'J08', job_id: '8' },
          { display: '기타', value: 'J99', code: 'J99', job_id: '99' }
        ]);
        
        // 기본 하위 직업도 설정
        setJobOptions({
          'J01': [{ display: '대표이사', value: 'J01_01', code: 'J01_01' }],
          'J02': [{ display: '의사', value: 'J02_01', code: 'J02_01' }],
          'J03': [{ display: '일반사무직', value: 'J03_01', code: 'J03_01' }]
        });
      } finally {
        setIsLoading(false);
      }
    };

    loadPrimaryJobs();
  }, []);

  return {
    jobOptions,
    primaryJobs,
    isLoading,
    error,
    getSubJobs
  };
}; 