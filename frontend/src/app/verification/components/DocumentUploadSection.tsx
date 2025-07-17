// src/app/verification/components/DocumentUploadSection.tsx
'use client'
import React from 'react';
import { DocumentCard } from './DocumentCard';

const requiredDocuments = [
  {
    id: 'family_register',
    title: '가족관계증명서',
    description: '본인 기준 상세 가족관계증명서',
    icon: '👨‍👩‍👧‍👦',
    required: true,
    examples: ['가족관계증명서(상세)', '본인 기준으로 발급된 것']
  },
  {
    id: 'resident_register',
    title: '주민등록등본',
    description: '세대주 및 세대원이 기재된 주민등록등본',
    icon: '🏠',
    required: true,
    examples: ['주민등록등본', '세대주 및 세대원 기재', '최근 3개월 이내 발급']
  },
  {
    id: 'marriage_certificate',
    title: '혼인관계증명서',
    description: '혼인신고접수증명서 또는 혼인관계증명서',
    icon: '💒',
    required: false,
    examples: ['혼인관계증명서', '혼인신고접수증명서', '기혼자만 해당']
  }
];

interface SubmittedDocument {
  type: string;
  url?: string;
  filename?: string;
  status?: string;
}

interface DocumentUploadSectionProps {
  submittedDocuments: SubmittedDocument[];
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
          <li>• 가족관계증명서는 본인 기준으로 발급받은 것만 인정됩니다</li>
          <li>• 주민등록등본은 최근 3개월 이내 발급된 것만 유효합니다</li>
          <li>• 혼인관계증명서는 기혼자만 제출하시면 됩니다</li>
          <li>• 개인정보는 안전하게 암호화되어 보관됩니다</li>
          <li>• 서류 검토에는 1-3일 정도 소요됩니다</li>
        </ul>
      </div>
    </div>
  );
};