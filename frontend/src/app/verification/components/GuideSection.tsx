// src/app/verification/components/GuideSection.tsx
'use client'
import React from 'react';

export const GuideSection = () => {
  return (
    <div className="mb-8">
      {/* 안내 메시지 */}
      <div className="bg-blue-500/20 backdrop-blur-md rounded-2xl p-6 border border-blue-400/30 mb-6">
        <h3 className="text-blue-300 font-bold text-lg mb-3">🔒 안전한 서류 인증</h3>
        <p className="text-blue-200 text-sm leading-relaxed">
          고품질의 매칭 서비스 제공을 위해 본인 확인 서류를 받고 있습니다. 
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
          <li>• 개인정보가 포함된 부분은 안전하게 보관됩니다</li>
          <li>• 허위 서류 제출 시 서비스 이용이 제한될 수 있습니다</li>
          <li>• 서류 검토에는 1-3일 정도 소요됩니다</li>
        </ul>
      </div>
    </div>
  );
};