// src/app/signup/hooks/useBaseSteps.ts
'use client'
import { useLocationOptions } from './useLocationOptions';

export const useBaseSteps = () => {
  const locationOptions = useLocationOptions();

  const baseSteps = [
    { id: 'name', question: '고객님 성함이\n어떻게 되세요?', type: 'text', placeholder: '실명을 입력해주세요', icon: '👋', field: 'name' },
    { id: 'id', question: '사용하실\n아이디를 입력해주세요', type: 'text', placeholder: '영문, 숫자 조합 6자 이상', icon: '🆔', field: 'id' },
    { id: 'password', question: '안전한 비밀번호를\n설정해주세요', type: 'password', placeholder: '영문, 숫자, 특수문자 조합 8자 이상', icon: '🔒', field: 'password' },
    { id: 'confirmPassword', question: '비밀번호를\n다시 한번 입력해주세요', type: 'password', placeholder: '위와 동일하게 입력해주세요', icon: '🔒', field: 'confirmPassword' },
    { id: 'email', question: '이메일 주소를\n알려주세요', type: 'email', placeholder: 'example@email.com', icon: '📧', field: 'email' },
    { id: 'phone', question: '휴대폰 번호를\n입력해주세요', type: 'tel', placeholder: '010-1234-5678', icon: '📱', field: 'phone', hasVerification: true },
    { id: 'age', question: '나이가\n어떻게 되세요?', type: 'number', placeholder: '숫자만 입력해주세요', unit: '세', icon: '👤', field: 'age' },
    { id: 'height', question: '키가\n어떻게 되세요?', type: 'number', placeholder: '숫자만 입력해주세요', unit: 'cm', icon: '📏', field: 'height' },
    { id: 'weight', question: '몸무게가\n어떻게 되세요?', type: 'number', placeholder: '숫자만 입력해주세요', unit: 'kg', icon: '⚖️', field: 'weight' },
    { id: 'location', question: '어디에\n살고 계세요?', type: 'location', icon: '📍', field: 'location', provinces: Object.keys(locationOptions) },
    { id: 'job', question: '어떤 일을\n하고 계세요?', type: 'text', placeholder: '회사원, 학생, 프리랜서 등', icon: '💼', field: 'job' },
    { id: 'education', question: '최종 학력을\n선택해주세요', type: 'select', icon: '🎓', field: 'education', options: ['고등학교 졸업', '대학교 재학', '대학교 졸업', '대학원 재학', '대학원 졸업'] },
    { id: 'income', question: '연소득이\n어떻게 되세요?', type: 'select', icon: '💰', field: 'income', options: ['2천만원 미만', '2천만원~3천만원', '3천만원~4천만원', '4천만원~5천만원', '5천만원~6천만원', '6천만원~7천만원', '7천만원~8천만원', '8천만원 이상', '비공개'] },
    { id: 'maritalStatus', question: '결혼 경험이\n있으신가요?', type: 'select', icon: '💒', field: 'maritalStatus', options: ['미혼', '이혼', '사별', '기타'] },
    { id: 'children', question: '자녀가\n있으신가요?', type: 'select', icon: '👶', field: 'children', options: ['없음', '1명', '2명', '3명', '4명 이상'] },
    { id: 'religion', question: '종교가\n있으신가요?', type: 'select', icon: '🙏', field: 'religion', options: ['무교', '기독교', '천주교', '불교', '기타'] },
    { id: 'smoking', question: '흡연을\n하시나요?', type: 'select', icon: '🚭', field: 'smoking', options: ['비흡연', '가끔', '자주'] },
    { id: 'drinking', question: '음주는 어느 정도\n하시나요?', type: 'select', icon: '🍷', field: 'drinking', options: ['안마심', '가끔', '자주'] },
    { id: 'hobby', question: '취미가\n무엇인가요?', type: 'text', placeholder: '영화감상, 운동, 독서 등', icon: '🎮', field: 'hobby' },
    {
      id: 'idealKeywords',
      question: '상대방에게 관심있는\n키워드를 선택해주세요',
      type: 'keywords',
      icon: '💕',
      field: 'idealKeywords',
      subtitle: '최대 3개 선택',
      keywords: [
        { id: 'age', label: '나이', icon: '👤', color: 'from-blue-500 to-blue-600' },
        { id: 'height', label: '키', icon: '📏', color: 'from-purple-500 to-purple-600' },
        { id: 'weight', label: '몸무게', icon: '⚖️', color: 'from-green-500 to-green-600' },
        { id:'location', label: '지역', icon: '📍', color: 'from-pink-500 to-pink-600' },
        { id:'children', label: '자녀', icon: '👶', color: 'from-pink-500 to-pink-600' },
        { id:'income', label: '연소득', icon: '💰', color: 'from-pink-500 to-pink-600' },
        { id:'maritalStatus', label: '결혼 경험', icon: '💒', color: 'from-pink-500 to-pink-600' },
        { id:'religion', label: '종교', icon: '🙏', color: 'from-pink-500 to-pink-600' },
        { id: 'personality', label: '성격', icon: '😊', color: 'from-pink-500 to-pink-600' },
        { id: 'lifestyle', label: '직업', icon: '💼', color: 'from-green-500 to-green-600' },
        { id: 'hobby', label: '취미', icon: '🎮', color: 'from-orange-500 to-orange-600' },
      ]
    }
  ];

  return baseSteps;
};