// src/app/verification/components/GuideSection.tsx
'use client'
import React from 'react';

export const GuideSection = () => {
  return (
    <div className="mb-8">
      {/* 안내 메시지 */}
      <div className="bg-blue-500/20 backdrop-blur-md rounded-2xl p-6 border border-blue-400/30 mb-6">
        <h3 className="text-blue-300 font-bold text-lg mb-3">🔒 가족관계 서류 인증</h3>
        <p className="text-blue-200 text-sm leading-relaxed">
          정확한 가족관계 정보 확인을 위해 공식 서류를 제출받고 있습니다. 
          모든 개인정보는 암호화되어 안전하게 보관되며, 인증 목적으로만 사용됩니다.
        </p>
      </div>

      {/* 주의사항 */}
      <div className="bg-orange-500/20 backdrop-blur-md rounded-2xl p-4 border border-orange-400/30">
        <h4 className="text-orange-300 font-semibold mb-2 flex items-center">
          ⚠️ 서류 제출 주의사항
        </h4>
        <ul className="text-orange-200 text-sm space-y-1">
          <li>• 서류는 선명하고 글자가 잘 보이도록 촬영해주세요</li>
          <li>• 가족관계증명서는 반드시 본인 기준으로 발급받아야 합니다</li>
          <li>• 주민등록등본은 최근 3개월 이내 발급된 것만 유효합니다</li>
          <li>• 혼인관계증명서는 기혼자만 제출하시면 됩니다</li>
          <li>• 서류 검토에는 1-3일 정도 소요됩니다</li>
        </ul>
      </div>
    </div>
  );
};