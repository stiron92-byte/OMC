'use client'
import { useState, useEffect } from 'react';
import { getJobCategories, getSubJobCategories } from '../api/masterData';

// API 응답 타입 정의
interface JobItem {
  job_code: string;
  display_name: string;
  is_active: boolean;
  sort_order: number;
}

export const useJobOptions = () => {
  const [jobOptions, setJobOptions] = useState<Record<string, string[]>>({});
  const [jobCodes, setJobCodes] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // 백업용 하드코딩 데이터 (API 실패 시 사용)
  const fallbackJobOptions = {
    '무직': [],
    '학생': [],
    '공무원': ['일반직', '경찰', '소방', '군인'],
    '교육직': ['유치원 교사', '초중고 교사', '대학교수', '학원강사'],
    '사무직': ['경영지원', '행정', '인사', '총무'],
    '전문직': ['의사', '변호사', '회계사', '약사'],
    '연구직': ['자연과학', '공학', '사회과학', '기타 연구'],
    '생산/기술직': ['기계', '전기', '전자', '건설'],
    '서비스직': ['요식업', '미용', '보건보조', '청소'],
    '영업/마케팅직': ['영업', '마케팅', 'CS/고객관리'],
    '프리랜서': ['디자이너', '작가', '번역가', '1인 콘텐츠'],
    '자영업': ['식당', '소매업', '온라인쇼핑몰'],
    '1차산업': ['농업', '어업', '축산업'],
    '예술/문화/엔터': ['음악', '미술', '연기', '영화제작'],
    '기타': []
  };

  // 하위 직업 데이터를 가져오는 함수
  const fetchSubJobs = async (jobCode: string, displayName: string) => {
    try {
      console.log(`💼 ${displayName}(${jobCode})의 하위 직업 데이터 로딩 시작...`);
      
      const subJobs = await getSubJobCategories(jobCode);
      console.log(`✅ ${displayName} 하위 직업 데이터:`, subJobs);
      
      if (Array.isArray(subJobs)) {
        const subJobNames = subJobs
          .filter((sub: JobItem) => sub.is_active) // 활성화된 직업만
          .sort((a: JobItem, b: JobItem) => a.sort_order - b.sort_order) // 정렬 순서대로
          .map((sub: JobItem) => sub.display_name);
        
        // 기존 jobOptions 업데이트
        setJobOptions(prev => ({
          ...prev,
          [displayName]: subJobNames
        }));
        
        return subJobNames;
      }
      
      return [];
    } catch (error) {
      console.error(`❌ ${displayName} 하위 직업 데이터 로딩 실패:`, error);
      return [];
    }
  };

  useEffect(() => {
    const fetchJobData = async () => {
      try {
        setIsLoading(true);
        setError(null);
        
        console.log('💼 직업 옵션 데이터 로딩 시작...');
        
        // API에서 메인 직업군 데이터 가져오기
        const mainJobs = await getJobCategories();
        console.log('mainJobs', mainJobs);
        
        if (Array.isArray(mainJobs)) {
          // 활성화된 직업군만 필터링하고 정렬
          const activeJobs = mainJobs
            .filter((job: JobItem) => job.is_active)
            .sort((a: JobItem, b: JobItem) => a.sort_order - b.sort_order);
          
          console.log('✅ 활성화된 직업군 데이터:', activeJobs);
          
          // jobOptions와 jobCodes 매핑 생성
          const jobMap: Record<string, string[]> = {};
          const codeMap: Record<string, string> = {};
          
          activeJobs.forEach((job: JobItem) => {
            const displayName = job.display_name;
            const jobCode = job.job_code;
            
            // 일단 메인 직업군만 처리 (하위 직업은 빈 배열로 시작)
            jobMap[displayName] = [];
            codeMap[displayName] = jobCode;
          });
          
          console.log('💼 직업 매핑 완료:', { jobMap, codeMap });
          
          setJobOptions(jobMap);
          setJobCodes(codeMap);
          
        } else {
          console.warn('⚠️ API 응답이 배열이 아님:', mainJobs);
          setJobOptions(fallbackJobOptions);
        }
        
      } catch (error) {
        console.error('❌ 직업 옵션 데이터 로딩 실패:', error);
        setError(error instanceof Error ? error.message : '직업 데이터를 불러오는데 실패했습니다.');
        
        // API 실패 시 백업 데이터 사용
        console.log('🔄 백업 직업 데이터 사용');
        setJobOptions(fallbackJobOptions);
        
      } finally {
        setIsLoading(false);
      }
    };

    fetchJobData();
  }, []);

  return {
    jobOptions,
    jobCodes,
    isLoading,
    error,
    fetchSubJobs, // 하위 직업 데이터를 가져오는 함수 제공
  };
}; 