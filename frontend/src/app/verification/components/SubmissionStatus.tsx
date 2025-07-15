// src/app/verification/components/SubmissionStatus.tsx
'use client'
import React from 'react';
import { Send, CheckCircle, Clock, AlertCircle } from 'lucide-react';

interface SubmissionStatusProps {
  verificationStatus: 'none' | 'submitted' | 'reviewing' | 'approved' | 'rejected';
  canSubmit: boolean;
  onSubmitAll: () => void;
}

export const SubmissionStatus = ({ verificationStatus, canSubmit, onSubmitAll }: SubmissionStatusProps) => {
  const getStatusConfig = () => {
    switch (verificationStatus) {
      case 'none':
        return {
          title: '서류 제출 준비',
          description: '필수 서류를 모두 업로드한 후 제출해주세요',
          bgColor: 'bg-white/10',
          borderColor: 'border-white/20',
          textColor: 'text-white'
        };
      case 'submitted':
      case 'reviewing':
        return {
          title: '검토 진행 중',
          description: '제출하신 서류를 관리자가 검토하고 있습니다. 1-3일 정도 소요됩니다.',
          bgColor: 'bg-orange-500/20',
          borderColor: 'border-orange-400/30',
          textColor: 'text-orange-300',
          icon: <Clock className="w-6 h-6 text-orange-400" />
        };
      case 'approved':
        return {
          title: '인증 완료! 🎉',
          description: '서류 검토가 완료되어 모든 서비스를 이용하실 수 있습니다.',
          bgColor: 'bg-green-500/20',
          borderColor: 'border-green-400/30',
          textColor: 'text-green-300',
          icon: <CheckCircle className="w-6 h-6 text-green-400" />
        };
      case 'rejected':
        return {
          title: '서류 재제출 필요',
          description: '일부 서류에 문제가 있어 재제출이 필요합니다. 반려 사유를 확인해주세요.',
          bgColor: 'bg-red-500/20',
          borderColor: 'border-red-400/30',
          textColor: 'text-red-300',
          icon: <AlertCircle className="w-6 h-6 text-red-400" />
        };
      default:
        return {
          title: '서류 제출',
          description: '서류를 업로드해주세요',
          bgColor: 'bg-white/10',
          borderColor: 'border-white/20',
          textColor: 'text-white'
        };
    }
  };

  const statusConfig = getStatusConfig();

  return (
    <div className="space-y-6">
      {/* 현재 상태 표시 */}
      <div className={`backdrop-blur-md rounded-2xl p-6 border ${statusConfig.bgColor} ${statusConfig.borderColor}`}>
        <div className="flex items-start space-x-4">
          {statusConfig.icon && (
            <div className="flex-shrink-0">
              {statusConfig.icon}
            </div>
          )}
          <div className="flex-1">
            <h3 className={`text-lg font-bold mb-2 ${statusConfig.textColor}`}>
              {statusConfig.title}
            </h3>
            <p className={`text-sm ${statusConfig.textColor.replace('text-', 'text-').replace('-300', '-200')}`}>
              {statusConfig.description}
            </p>
          </div>
        </div>
      </div>

      {/* 제출 버튼 */}
      {verificationStatus === 'none' && (
        <button
          onClick={onSubmitAll}
          disabled={!canSubmit}
          className={`w-full py-4 rounded-2xl font-bold text-lg transition-all duration-200 flex items-center justify-center space-x-3 ${
            canSubmit
              ? 'bg-gradient-to-r from-pink-600 to-purple-600 text-white hover:shadow-lg transform hover:scale-[1.02]'
              : 'bg-gray-600/60 text-gray-400 cursor-not-allowed'
          }`}
        >
          <Send className="w-5 h-5" />
          <span>서류 제출하기</span>
        </button>
      )}

      {/* 재제출 버튼 */}
      {verificationStatus === 'rejected' && (
        <button
          onClick={onSubmitAll}
          disabled={!canSubmit}
          className={`w-full py-4 rounded-2xl font-bold text-lg transition-all duration-200 flex items-center justify-center space-x-3 ${
            canSubmit
              ? 'bg-gradient-to-r from-orange-600 to-red-600 text-white hover:shadow-lg transform hover:scale-[1.02]'
              : 'bg-gray-600/60 text-gray-400 cursor-not-allowed'
          }`}
        >
          <Send className="w-5 h-5" />
          <span>서류 재제출하기</span>
        </button>
      )}

      {/* 완료된 경우 홈으로 이동 */}
      {verificationStatus === 'approved' && (
        <button
          onClick={() => window.location.href = '/'}
          className="w-full bg-gradient-to-r from-green-600 to-emerald-600 text-white py-4 rounded-2xl font-bold text-lg hover:shadow-lg transform hover:scale-[1.02] transition-all duration-200"
        >
          홈으로 이동
        </button>
      )}
    </div>
  );
};