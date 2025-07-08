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
  isIdealMode?: boolean;
}

export const JobStep = ({ 
  formData, 
  jobOptions, 
  jobCodes, 
  fetchSubJobs, 
  isLoading,
  onInputChange, 
  onNextStep,
  isIdealMode = false
}: JobStepProps) => {
  console.log('jobOptions', jobOptions);
  
  // 이상형 모드일 때 사용할 필드명 결정
  const jobField = isIdealMode ? 'ideal_job_value' : 'job';
  const jobDetailField = isIdealMode ? 'ideal_job_detail' : 'jobDetail';
  
  // 현재 선택된 값 가져오기
  const currentJob = formData[jobField] as string || '';
  const currentJobDetail = formData[jobDetailField] as string || '';
  
  // 코드에서 display_name을 찾는 함수
  const getJobDisplayName = (jobCode: string) => {
    return Object.keys(jobCodes).find(name => jobCodes[name] === jobCode) || jobCode;
  };
  
  // 메인 직업 선택 핸들러
  const handleMainJobSelect = async (job: string) => {
    const jobCode = jobCodes[job];
    onInputChange(jobField, jobCode); // 코드로 저장
    onInputChange(jobDetailField, ''); // 하위 직업 초기화
    
    // 하위 직업 데이터 로딩
    await fetchSubJobs(jobCode, job);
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
      {!currentJob && (
        <div className="space-y-3">
          <p className="text-center text-gray-300 mb-4">
            {isIdealMode ? '선호하는 직업 분야를 선택해주세요' : '직업 분야를 선택해주세요'}
          </p>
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
      
      {currentJob && (
        <div className="space-y-3">
          <div className="flex items-center justify-between mb-4">
            <p className="text-gray-300">
              {isIdealMode 
                ? `${getJobDisplayName(currentJob)}에서 선호하는 직업은?`
                : `${getJobDisplayName(currentJob)}에서 어떤 일을 하시나요?`
              }
            </p>
            <button
              onClick={() => {
                onInputChange(jobField, '');
                onInputChange(jobDetailField, '');
              }}
              className="text-sm text-pink-400 hover:text-pink-300"
            >
              직업 분야 변경
            </button>
          </div>
          
          {/* 하위 직업 로딩 중 */}
          {jobOptions[getJobDisplayName(currentJob)]?.length === 0 && (
            <div className="text-center py-4">
              <div className="text-gray-300">하위 직업을 불러오는 중...</div>
            </div>
          )}
          
          {/* 하위 직업 목록 */}
          {jobOptions[getJobDisplayName(currentJob)]?.map((jobDetail) => (
            <button
              key={jobDetail}
              onClick={() => {
                onInputChange(jobDetailField, jobDetail);
                setTimeout(() => onNextStep(), 300);
              }}
              className={`w-full p-4 text-left rounded-2xl transition-all duration-200 backdrop-blur-md border ${
                currentJobDetail === jobDetail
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