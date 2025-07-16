// src/app/verification/components/DocumentCard.tsx
'use client'
import React, { useRef } from 'react';
import { Upload, CheckCircle, X, Clock, AlertCircle, Camera, Image } from 'lucide-react';

interface DocumentCardProps {
  documentType: any;
  submittedDocument?: any;
  isUploading: boolean;
  onUpload: (documentType: string, file: File) => void;
  onDelete: (documentType: string) => void;
}

export const DocumentCard = ({
  documentType,
  submittedDocument,
  isUploading,
  onUpload,
  onDelete
}: DocumentCardProps) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      onUpload(documentType.id, file);
    }
  };

  const getStatusColor = () => {
    if (submittedDocument) {
      switch (submittedDocument.status) {
        case 'approved': return 'border-green-400/50 bg-green-500/10';
        case 'rejected': return 'border-red-400/50 bg-red-500/10';
        case 'pending': return 'border-orange-400/50 bg-orange-500/10';
        default: return 'border-white/20 bg-white/10';
      }
    }
    return 'border-white/20 bg-white/10';
  };

  const getStatusIcon = () => {
    if (isUploading) return <Clock className="w-5 h-5 text-orange-400 animate-spin" />;
    if (submittedDocument) {
      switch (submittedDocument.status) {
        case 'approved': return <CheckCircle className="w-5 h-5 text-green-400" />;
        case 'rejected': return <AlertCircle className="w-5 h-5 text-red-400" />;
        case 'pending': return <Clock className="w-5 h-5 text-orange-400" />;
        default: return <CheckCircle className="w-5 h-5 text-blue-400" />;
      }
    }
    return null;
  };

  const getStatusText = () => {
    if (isUploading) return '업로드 중...';
    if (submittedDocument) {
      switch (submittedDocument.status) {
        case 'approved': return '승인 완료';
        case 'rejected': return '반려됨';
        case 'pending': return '검토 중';
        default: return '업로드 완료';
      }
    }
    return null;
  };

  return (
    <div className={`backdrop-blur-md rounded-2xl p-4 border transition-all duration-300 ${getStatusColor()}`}>
      <div className="flex items-start space-x-4">
        {/* 서류 타입 아이콘 */}
        <div className="text-3xl">{documentType.icon}</div>

        <div className="flex-1">
          {/* 서류 제목과 상태 */}
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center space-x-2">
              <h4 className="font-semibold text-white">{documentType.title}</h4>
              {documentType.required && (
                <span className="text-xs bg-red-500/20 text-red-400 px-2 py-1 rounded-full">필수</span>
              )}
            </div>
            {getStatusIcon()}
          </div>

          {/* 서류 설명 */}
          <p className="text-white/70 text-sm mb-3">{documentType.description}</p>

          {/* 상태별 UI */}
          {submittedDocument ? (
            <div className="space-y-2">
              {/* 업로드된 파일 정보 */}
              <div className="flex items-center justify-between bg-white/5 rounded-lg p-3">
                <div className="flex items-center space-x-2">
                  <div className="w-8 h-8 bg-white/10 rounded-lg flex items-center justify-center">
                    📄
                  </div>
                  <div>
                    <p className="text-white text-sm font-medium">{submittedDocument.fileName}</p>
                    <p className="text-white/60 text-xs">{getStatusText()}</p>
                  </div>
                </div>
                
                {submittedDocument.status !== 'approved' && (
                  <button
                    onClick={() => onDelete(documentType.id)}
                    className="w-8 h-8 bg-red-500/20 rounded-lg flex items-center justify-center hover:bg-red-500/30 transition-colors"
                  >
                    <X className="w-4 h-4 text-red-400" />
                  </button>
                )}
              </div>

              {/* 반려 사유 */}
              {submittedDocument.status === 'rejected' && submittedDocument.reason && (
                <div className="bg-red-500/10 border border-red-400/30 rounded-lg p-3">
                  <p className="text-red-400 text-sm font-medium mb-1">반려 사유</p>
                  <p className="text-red-300 text-xs">{submittedDocument.reason}</p>
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-3">
              {/* 업로드 버튼들 */}
              <div className="flex space-x-2">
                <button
                  onClick={() => cameraInputRef.current?.click()}
                  disabled={isUploading}
                  className="flex-1 bg-gradient-to-r from-blue-500 to-cyan-500 text-white py-3 rounded-xl font-semibold flex items-center justify-center space-x-2 hover:shadow-lg transform hover:scale-[1.02] transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Camera className="w-4 h-4" />
                  <span>촬영</span>
                </button>
                
                <button
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isUploading}
                  className="flex-1 bg-gradient-to-r from-purple-500 to-pink-500 text-white py-3 rounded-xl font-semibold flex items-center justify-center space-x-2 hover:shadow-lg transform hover:scale-[1.02] transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Image className="w-4 h-4" />
                  <span>앨범</span>
                </button>
              </div>

              {/* 예시 텍스트 */}
              <div className="bg-white/5 rounded-lg p-3">
                <p className="text-white/60 text-xs mb-1">제출 가능한 서류:</p>
                <p className="text-white/80 text-xs">
                  {documentType.examples.join(', ')}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 숨겨진 파일 입력 */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*,.pdf"
        onChange={handleFileSelect}
        className="hidden"
      />
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={handleFileSelect}
        className="hidden"
      />
    </div>
  );
};