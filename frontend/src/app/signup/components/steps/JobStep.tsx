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
    const subJobs = await fetchSubJobs(jobCode, job);
    
    // 하위 직업이 없으면 메인 직업만으로 완료하고 다음 단계로 진행
    if (!subJobs || subJobs.length === 0) {
      console.log(`📝 ${job} 직업은 하위 직업이 없어서 메인 직업만으로 완료 처리`);
      onInputChange(jobDetailField, job); // 메인 직업명을 jobDetail에도 저장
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
          
          {/* 하위 직업이 선택 완료된 경우 */}
          {currentJobDetail && (
            <div className="text-center py-6">
              <div className="bg-green-500/20 border border-green-500/30 rounded-2xl p-4">
                <div className="text-green-400 text-lg font-medium">✅ 직업 선택 완료</div>
                <div className="text-white mt-2">
                  {getJobDisplayName(currentJob)} - {currentJobDetail}
                </div>
              </div>
            </div>
          )}
          
          {/* 하위 직업이 없어서 메인 직업만 선택된 경우 또는 하위 직업 목록이 있는 경우 */}
          {!currentJobDetail && (
            <>
              {/* 하위 직업 로딩 중 */}
              {jobOptions[getJobDisplayName(currentJob)] === undefined && (
                <div className="text-center py-4">
                  <div className="inline-block animate-spin rounded-full h-6 w-6 border-b-2 border-white mb-2"></div>
                  <div className="text-gray-300">하위 직업을 불러오는 중...</div>
                </div>
              )}
              
              {/* 하위 직업 목록 */}
              {jobOptions[getJobDisplayName(currentJob)]?.length > 0 && 
                jobOptions[getJobDisplayName(currentJob)]?.map((jobDetail) => (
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
                ))
              }
            </>
          )}
        </div>
      )}
    </div>
  );
}; 