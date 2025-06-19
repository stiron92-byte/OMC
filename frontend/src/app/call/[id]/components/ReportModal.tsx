// src/app/call/[id]/components/ReportModal.tsx
'use client'
import React, { useState } from 'react';
import { X, Send } from 'lucide-react';

interface ReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: { type: string; content: string }) => void;
}

const reportTypes = [
  { value: 'inappropriate', label: '부적절한 언행' },
  { value: 'harassment', label: '성희롱/괴롭힘' },
  { value: 'spam', label: '스팸/광고' },
  { value: 'fake', label: '허위 정보' },
  { value: 'other', label: '기타' }
];

export const ReportModal = ({ isOpen, onClose, onSubmit }: ReportModalProps) => {
  const [reportType, setReportType] = useState('');
  const [reportContent, setReportContent] = useState('');

  const handleSubmit = () => {
    if (!reportType) {
      alert('신고 유형을 선택해주세요.');
      return;
    }
    if (!reportContent.trim()) {
      alert('신고 내용을 입력해주세요.');
      return;
    }
    
    onSubmit({ type: reportType, content: reportContent.trim() });
    
    // 초기화
    setReportType('');
    setReportContent('');
  };

  const handleClose = () => {
    setReportType('');
    setReportContent('');
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* 배경 오버레이 */}
      <div 
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={handleClose}
      ></div>
      
      {/* 모달 컨텐츠 */}
      <div className="relative bg-white/95 backdrop-blur-md rounded-3xl p-6 w-full max-w-sm mx-auto shadow-2xl border border-white/20">
        {/* 헤더 */}
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-bold text-gray-800">사용자 신고</h3>
          <button
            onClick={handleClose}
            className="w-8 h-8 flex items-center justify-center rounded-full bg-gray-200 hover:bg-gray-300 transition-colors"
          >
            <X className="w-5 h-5 text-gray-600" />
          </button>
        </div>

        {/* 신고 유형 선택 */}
        <div className="mb-6">
          <label className="block text-sm font-semibold text-gray-700 mb-3">
            신고 유형 *
          </label>
          <div className="space-y-2">
            {reportTypes.map((type) => (
              <label
                key={type.value}
                className="flex items-center p-3 rounded-xl bg-gray-50 hover:bg-gray-100 cursor-pointer transition-colors"
              >
                <input
                  type="radio"
                  name="reportType"
                  value={type.value}
                  checked={reportType === type.value}
                  onChange={(e) => setReportType(e.target.value)}
                  className="w-4 h-4 text-red-500 mr-3"
                />
                <span className="text-gray-700">{type.label}</span>
              </label>
            ))}
          </div>
        </div>

        {/* 신고 내용 입력 */}
        <div className="mb-6">
          <label className="block text-sm font-semibold text-gray-700 mb-3">
            신고 내용 *
          </label>
          <textarea
            value={reportContent}
            onChange={(e) => setReportContent(e.target.value)}
            placeholder="신고하는 이유를 자세히 설명해주세요."
            className="w-full h-24 p-3 rounded-xl border border-gray-200 focus:border-red-400 focus:ring-2 focus:ring-red-100 outline-none resize-none text-gray-700 placeholder-gray-400"
            maxLength={500}
          />
          <div className="text-right text-xs text-gray-400 mt-1">
            {reportContent.length}/500
          </div>
        </div>

        {/* 버튼 영역 */}
        <div className="flex space-x-3">
          <button
            onClick={handleClose}
            className="flex-1 py-3 rounded-xl bg-gray-200 hover:bg-gray-300 text-gray-700 font-semibold transition-colors"
          >
            취소
          </button>
          <button
            onClick={handleSubmit}
            className="flex-1 py-3 rounded-xl bg-red-500 hover:bg-red-600 text-white font-semibold transition-colors flex items-center justify-center space-x-2"
          >
            <Send className="w-4 h-4" />
            <span>신고하기</span>
          </button>
        </div>

        {/* 안내 문구 */}
        <p className="text-xs text-gray-500 text-center mt-4 leading-relaxed">
          허위 신고 시 서비스 이용이 제한될 수 있습니다.<br />
          신고 내용은 관리자가 검토 후 처리됩니다.
        </p>
      </div>
    </div>
  );
};