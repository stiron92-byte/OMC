'use client'
import React from 'react';

interface JobStepProps {
  formData: {
    job?: string;
    jobDetail?: string;
    [key: string]: unknown;
  };
  jobOptions: Record<string, string[]>;
  jobCodes: Record<string, string>;
  fetchSubJobs: (jobCode: string, displayName: string) => Promise<string[]>;
  isLoading: boolean;
  onInputChange: (field: string, value: string) => void;
  onNextStep: () => void;
}

export const JobStep = ({ 
  formData, 
  jobOptions, 
  jobCodes, 
  fetchSubJobs, 
  isLoading,
  onInputChange, 
  onNextStep 
}: JobStepProps) => {
  
  // 코드에서 display_name을 찾는 함수
  const getJobDisplayName = (jobCode: string) => {
    return Object.keys(jobCodes).find(name => jobCodes[name] === jobCode) || jobCode;
  };
  
  // 메인 직업 선택 핸들러
  const handleMainJobSelect = async (job: string) => {
    const jobCode = jobCodes[job];
    onInputChange('job', jobCode); // 코드로 저장
    onInputChange('jobDetail', ''); // 하위 직업 초기화
    
    // 하위 직업 데이터 로딩
    const subJobs = await fetchSubJobs(jobCode, job);
    
    // 하위 직업이 없으면 자동으로 다음 단계로
    if (subJobs.length === 0) {
      setTimeout(() => onNextStep(), 300);
    }
  };

  // 로딩 중일 때 표시할 컴포넌트
  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="text-white text-lg">직업 정보를 불러오는 중...</div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {!formData.job && (
        <div className="space-y-3">
          <p className="text-center text-gray-300 mb-4">직업군을 선택해주세요</p>
          {Object.keys(jobOptions).map((jobCategory) => (
            <button
              key={jobCategory}
              onClick={() => handleMainJobSelect(jobCategory)}
              className="w-full p-4 text-left rounded-2xl bg-white/10 hover:bg-white/20 text-white transition-all duration-200 backdrop-blur-md border border-white/20"
            >
              {jobCategory}
            </button>
          ))}
        </div>
      )}
      
      {formData.job && (
        <div className="space-y-3">
          <div className="flex items-center justify-between mb-4">
            <p className="text-gray-300">{getJobDisplayName(formData.job)}의 어떤 직업인가요?</p>
            <button
              onClick={() => {
                onInputChange('job', '');
                onInputChange('jobDetail', '');
              }}
              className="text-sm text-pink-400 hover:text-pink-300"
            >
              직업군 변경
            </button>
          </div>
          
          {/* 하위 직업 로딩 중 */}
          {jobOptions[getJobDisplayName(formData.job)]?.length === 0 && (
            <div className="text-center py-4">
              <div className="text-gray-300">하위 직업을 불러오는 중...</div>
            </div>
          )}
          
          {/* 하위 직업 목록 */}
          {jobOptions[getJobDisplayName(formData.job)]?.length > 0 && jobOptions[getJobDisplayName(formData.job)]?.map((jobDetail) => (
            <button
              key={jobDetail}
              onClick={() => {
                onInputChange('jobDetail', jobDetail);
                setTimeout(() => onNextStep(), 300);
              }}
              className={`w-full p-4 text-left rounded-2xl transition-all duration-200 backdrop-blur-md border ${
                formData.jobDetail === jobDetail
                  ? 'bg-pink-600 text-white transform scale-[1.02] border-pink-500'
                  : 'bg-white/10 hover:bg-white/20 text-white border-white/20'
              }`}
            >
              {jobDetail}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}; 