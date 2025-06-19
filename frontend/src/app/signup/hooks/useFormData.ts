// src/app/signup/hooks/useFormData.ts
'use client'
import { useState } from 'react';

export const useFormData = () => {
  const [formData, setFormData] = useState({
    // 기본 정보
    name: '',
    id: '',
    password: '',
    confirmPassword: '',
    email: '',
    phone: '',
    verificationCode: '',
    
    // 개인 정보
    age: '',
    height: '',
    weight: '',
    location: '',
    locationDetail: '',
    job: '',
    education: '',
    income: '',
    maritalStatus: '',
    children: '',
    religion: '',
    smoking: '',
    drinking: '',
    hobby: '',
    
    // 이상형 정보
    idealKeywords: [],
    idealAge: '',
    idealHeight: '',
    idealPersonality: '',
    idealJob: '',
    idealHobby: '',
    idealValues: '',
    
    // 약관 동의
    privacyAgree: false,
    serviceAgree: false,
    marketingAgree: false
  });

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleKeywordToggle = (keywordId: string) => {
    setFormData(prev => {
      const selected = prev.idealKeywords;
      if (selected.includes(keywordId)) {
        return { ...prev, idealKeywords: selected.filter(k => k !== keywordId) };
      } else if (selected.length < 3) {
        return { ...prev, idealKeywords: [...selected, keywordId] };
      }
      return prev;
    });
  };

  return {
    formData,
    handleInputChange,
    handleKeywordToggle
  };
};