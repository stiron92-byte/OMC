// src/app/verification/components/DocumentUploadSection.tsx
'use client'
import React from 'react';
import { DocumentCard } from './DocumentCard';

const requiredDocuments = [
  {
    id: 'identity',
    title: '신분증',
    description: '주민등록증, 운전면허증, 여권 중 1개',
    icon: '🆔',
    required: true,
    examples: ['주민등록증 앞면', '운전면허증', '여권 사진페이지']
  },
  {
    id: 'income',
    title: '소득증명서',
    description: '재직증명서, 소득금액증명원, 급여명세서 중 1개',
    icon: '💼',
    required: true,
    examples: ['재직증명서', '소득금액증명원', '최근 3개월 급여명세서']
  },
  {
    id: 'education',
    title: '학력증명서',
    description: '졸업증명서, 재학증명서',
    icon: '🎓',
    required: false,
    examples: ['졸업증명서', '재학증명서', '학위증']
  }
];

interface DocumentUploadSectionProps {
  submittedDocuments: any[];
  uploadingDocuments: string[];
  onDocumentUpload: (documentType: string, file: File) => void;
  onDocumentDelete: (documentType: string) => void;
}

export const DocumentUploadSection = ({
  submittedDocuments,
  uploadingDocuments,
  onDocumentUpload,
  onDocumentDelete
}: DocumentUploadSectionProps) => {
  return (
    <div className="mb-8">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-bold text-white">제출 서류</h3>
        <span className="text-sm text-pink-400 font-medium">
          * 필수 서류는 반드시 제출해주세요
        </span>
      </div>

      <div className="space-y-4">
        {requiredDocuments.map((docType) => {
          const submitted = submittedDocuments.find(doc => doc.type === docType.id);
          const isUploading = uploadingDocuments.includes(docType.id);

          return (
            <DocumentCard
              key={docType.id}
              documentType={docType}
              submittedDocument={submitted}
              isUploading={isUploading}
              onUpload={onDocumentUpload}
              onDelete={onDocumentDelete}
            />
          );
        })}
      </div>

      {/* 주의사항 */}
      <div className="mt-6 bg-orange-500/20 backdrop-blur-md rounded-2xl p-4 border border-orange-400/30">
        <h4 className="text-orange-300 font-semibold mb-2 flex items-center">
          ⚠️ 서류 제출 주의사항
        </h4>
        <ul className="text-orange-200 text-sm space-y-1">
          <li>• 서류는 선명하고 글자가 잘 보이도록 촬영해주세요</li>
          <li>• 개인정보가 포함된 부분은 안전하게 보관됩니다</li>
          <li>• 허위 서류 제출 시 서비스 이용이 제한될 수 있습니다</li>
          <li>• 서류 검토에는 1-3일 정도 소요됩니다</li>
        </ul>
      </div>
    </div>
  );
};