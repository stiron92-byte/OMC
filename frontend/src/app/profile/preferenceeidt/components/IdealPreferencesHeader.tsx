import React from 'react';
import { ArrowLeft, Save, RefreshCw } from 'lucide-react';

interface IdealPreferencesHeaderProps {
  currentStep: number;
  totalSteps: number;
  onBack: () => void;
  onSave: () => void;
  hasChanges: boolean;
  updating: boolean;
}

export const IdealPreferencesHeader: React.FC<IdealPreferencesHeaderProps> = ({
  currentStep,
  totalSteps,
  onBack,
  onSave,
  hasChanges,
  updating
}) => {
  const stepLabels = ['기본 선호도', '세부 선호도'];
  
  return (
    <div className="relative z-10">
      {/* 상단 네비게이션 */}
      <div className="flex items-center justify-between p-6">
        <button
          onClick={onBack}
          className="w-10 h-10 bg-white/10 backdrop-blur-md rounded-full flex items-center justify-center border border-white/20 hover:bg-white/20 transition-colors"
        >
          <ArrowLeft className="w-5 h-5 text-white" />
        </button>
        
        <h1 className="text-white font-bold text-lg">이상형 설정</h1>
        
        <button
          onClick={onSave}
          disabled={!hasChanges || updating}
          className={`w-10 h-10 backdrop-blur-md rounded-full flex items-center justify-center border transition-all ${
            hasChanges && !updating
              ? 'bg-pink-600 border-pink-500 hover:bg-pink-700' 
              : 'bg-white/10 border-white/20 opacity-50 cursor-not-allowed'
          }`}
        >
          {updating ? (
            <RefreshCw className="w-5 h-5 text-white animate-spin" />
          ) : (
            <Save className="w-5 h-5 text-white" />
          )}
        </button>
      </div>

      {/* 진행 단계 표시 */}
      <div className="px-6 mb-6">
        <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/20">
          {/* 단계 인디케이터 */}
          <div className="flex items-center mb-3">
            {Array.from({ length: totalSteps }, (_, index) => (
              <React.Fragment key={index}>
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold transition-all ${
                    index + 1 === currentStep
                      ? 'bg-pink-500 text-white'
                      : index + 1 < currentStep
                      ? 'bg-green-500 text-white'
                      : 'bg-white/20 text-white/60'
                  }`}
                >
                  {index + 1 < currentStep ? '✓' : index + 1}
                </div>
                {index < totalSteps - 1 && (
                  <div
                    className={`flex-1 h-0.5 mx-2 transition-all ${
                      index + 1 < currentStep
                        ? 'bg-green-500'
                        : 'bg-white/20'
                    }`}
                  />
                )}
              </React.Fragment>
            ))}
          </div>

          {/* 현재 단계 정보 */}
          <div className="text-center">
            <h2 className="text-white font-semibold text-lg">
              {stepLabels[currentStep - 1]}
            </h2>
            <p className="text-white/70 text-sm">
              {currentStep}/{totalSteps} 단계
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}; 