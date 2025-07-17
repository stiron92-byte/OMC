// src/app/verification/components/VerificationProgress.tsx
'use client'
import React from 'react';
import { CheckCircle, Clock, Upload } from 'lucide-react';

const steps = [
  { id: 1, title: '서류 업로드', icon: Upload, description: '필요한 서류를 업로드합니다' },
  { id: 2, title: '검토 중', icon: Clock, description: '관리자가 서류를 검토합니다' },
  { id: 3, title: '승인 완료', icon: CheckCircle, description: '인증이 완료되었습니다' }
];

interface SubmittedDocument {
  type: string;
  status: string;
}

interface VerificationProgressProps {
  currentStep: number;
  submittedDocuments: SubmittedDocument[];
}

export const VerificationProgress = ({ currentStep, submittedDocuments }: VerificationProgressProps) => {
  const getStepStatus = (stepId: number) => {
    if (stepId < currentStep) return 'completed';
    if (stepId === currentStep) return 'current';
    return 'upcoming';
  };

  const requiredDocuments = 2; // 필수 서류 개수 (가족관계증명서, 주민등록등본)
  const requiredDocumentTypes = ['family_register', 'resident_register'];
  const completedDocuments = submittedDocuments.filter(doc => 
    requiredDocumentTypes.includes(doc.type) && doc.status === 'uploaded'
  ).length;
  const progressPercentage = (completedDocuments / requiredDocuments) * 100;

  return (
    <div className="mb-8">
      {/* 전체 진행률 */}
      <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20 mb-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-white">인증 진행률</h3>
          <span className="text-pink-400 font-bold">{Math.round(progressPercentage)}%</span>
        </div>
        
        <div className="w-full bg-white/20 rounded-full h-3 mb-2">
          <div 
            className="bg-gradient-to-r from-pink-500 to-purple-500 h-3 rounded-full transition-all duration-500"
            style={{ width: `${progressPercentage}%` }}
          />
        </div>
        
        <p className="text-white/70 text-sm">
          {completedDocuments}/{requiredDocuments} 서류 업로드 완료
        </p>
      </div>

      {/* 단계별 진행 상황 */}
      <div className="space-y-4">
        {steps.map((step) => {
          const status = getStepStatus(step.id);
          return (
            <div key={step.id} className="flex items-center space-x-4">
              <div className={`w-12 h-12 rounded-full flex items-center justify-center transition-all duration-300 ${
                status === 'completed' 
                  ? 'bg-green-500 shadow-lg shadow-green-500/30' 
                  : status === 'current'
                    ? 'bg-gradient-to-r from-pink-500 to-purple-500 shadow-lg shadow-pink-500/30'
                    : 'bg-gray-600/60'
              }`}>
                <step.icon className={`w-6 h-6 ${
                  status === 'upcoming' ? 'text-gray-400' : 'text-white'
                }`} />
              </div>
              
              <div className="flex-1">
                <h4 className={`font-semibold ${
                  status === 'upcoming' ? 'text-gray-400' : 'text-white'
                }`}>
                  {step.title}
                </h4>
                <p className={`text-sm ${
                  status === 'upcoming' ? 'text-gray-500' : 'text-white/70'
                }`}>
                  {step.description}
                </p>
              </div>
              
              {status === 'completed' && (
                <CheckCircle className="w-6 h-6 text-green-400" />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};