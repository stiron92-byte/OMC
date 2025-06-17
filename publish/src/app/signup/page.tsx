'use client'
import React, { useState, useEffect } from 'react';
import { Heart, Eye, EyeOff, Mail, Lock, User, Phone, Check } from 'lucide-react';
import { useRouter } from 'next/navigation';

// Header 컴포넌트
const Header = ({ currentStep, onPrevStep, onNextStep, canGoPrev, canGoNext, totalSteps }) => (
  <header className="flex justify-between items-center p-6 relative z-10">
    <button
      onClick={onPrevStep}
      disabled={!canGoPrev}
      className={`p-3 rounded-full transition-all duration-200 ${
        canGoPrev 
          ? 'text-white/80 hover:text-white hover:bg-white/10' 
          : 'text-white/30 cursor-not-allowed'
      }`}
    >
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
      </svg>
    </button>
    
    <div className="text-white/60 text-sm font-medium">
      {currentStep + 1} / {totalSteps}
    </div>
    
    <button
      onClick={onNextStep}
      disabled={!canGoNext}
      className={`p-3 rounded-full transition-all duration-200 ${
        canGoNext 
          ? 'text-white/80 hover:text-white hover:bg-white/10' 
          : 'text-white/30 cursor-not-allowed'
      }`}
    >
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
      </svg>
    </button>
  </header>
);

const SignupFlow = () => {
  const [currentStep, setCurrentStep] = useState(0);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const router = useRouter();

  // Form states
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

  const locationOptions = {
    '서울': ['강남구', '강동구', '강북구', '강서구', '관악구', '광진구', '구로구', '금천구', '노원구', '도봉구'],
    '경기': ['수원시', '고양시', '용인시', '성남시', '부천시', '화성시', '안산시', '안양시', '평택시', '시흥시'],
    '인천': ['중구', '동구', '미추홀구', '연수구', '남동구', '부평구', '계양구', '서구'],
    '부산': ['중구', '서구', '동구', '영도구', '부산진구', '동래구', '남구', '북구', '해운대구'],
    '대구': ['중구', '동구', '서구', '남구', '북구', '수성구', '달서구'],
    '대전': ['동구', '중구', '서구', '유성구', '대덕구'],
    '광주': ['동구', '서구', '남구', '북구', '광산구'],
    '울산': ['중구', '남구', '동구', '북구'],
    '제주': ['제주시', '서귀포시']
  };

  // 기본 단계 정의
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

  // 이상형 질문 템플릿
  const idealQuestionTemplates = {
    age: { 
      question: '선호하는 상대방의\n나이 범위는?', 
      icon: '👤', 
      field: 'idealAge', 
      options: ['40대 초반 (40-44세)', '40대 후반 (45-49세)', '50대 초반 (50-54세)', '50대 후반 (55-59세)', '60대 이상', '나이 상관없음'] 
    },
    
    height: { 
      question: '선호하는 상대방의\n키는?', 
      icon: '📏', 
      field: 'idealHeight', 
      options: ['150cm 이하', '160cm 이상', '170cm 이상', '175cm 이상', '180cm 이상', '키 상관없음'] 
    },
    
    weight: { 
      question: '선호하는 상대방의\n체형은?', 
      icon: '⚖️', 
      field: 'idealWeight', 
      options: ['마른 체형', '보통 체형', '통통한 체형', '근육질 체형', '체형 상관없음'] 
    },
    
    location: { 
      question: '선호하는 상대방의\n거주 지역은?', 
      icon: '📍', 
      field: 'idealLocation', 
      options: ['서울', '경기도', '부산', '대구', '인천', '광주', '대전', '울산', '기타 지역', '지역 상관없음'] 
    },
    
    children: { 
      question: '상대방의 자녀 계획에 대한\n선호도는?', 
      icon: '👶', 
      field: 'idealChildren', 
      options: ['자녀를 원하는 분', '자녀를 원하지 않는 분', '기존 자녀가 있어도 괜찮은 분', '자녀 계획 상관없음'] 
    },
    
    income: { 
      question: '선호하는 상대방의\n연소득 수준은?', 
      icon: '💰', 
      field: 'idealIncome', 
      options: ['3천만원 이하', '3천-5천만원', '5천-7천만원', '7천만원-1억원', '1억원 이상', '소득 상관없음'] 
    },
    
    maritalStatus: { 
      question: '선호하는 상대방의\n결혼 경험은?', 
      icon: '💒', 
      field: 'idealMaritalStatus', 
      options: ['미혼', '이혼 경험자', '사별 경험자', '결혼 경험 상관없음'] 
    },
    
    religion: { 
      question: '선호하는 상대방의\n종교는?', 
      icon: '🙏', 
      field: 'idealReligion', 
      options: ['기독교', '천주교', '불교', '이슬람교', '기타 종교', '무종교', '종교 상관없음'] 
    },
    
    personality: { 
      question: '선호하는 상대방의\n성격은?', 
      icon: '😊', 
      field: 'idealPersonality', 
      options: ['유머러스하고 밝은', '진지하고 신중한', '활발하고 외향적인', '조용하고 차분한', '로맨틱하고 감성적인', '현실적이고 논리적인', '성격 상관없음'] 
    },
    
    lifestyle: { 
      question: '선호하는 상대방의\n직업 분야는?', 
      icon: '💼', 
      field: 'idealJob', 
      options: ['사무직', '전문직 (의사/변호사 등)', '교육직', '공무원', '자영업', 'IT/개발자', '예술/창작직', '서비스업', '학생', '직업 상관없음'] 
    },
    
    hobby: { 
      question: '선호하는 상대방의\n취미는?', 
      icon: '🎮', 
      field: 'idealHobby', 
      options: ['운동/스포츠', '영화/드라마 감상', '독서', '음악 감상/연주', '여행', '요리/베이킹', '게임', '미술/공예', '사진/영상', '취미 상관없음'] 
    }
  };

  useEffect(() => {
    const style = document.createElement('style');
    style.textContent = `
      @keyframes fade-in {
        from { opacity: 0; transform: translateY(20px); }
        to { opacity: 1; transform: translateY(0); }
      }
      @keyframes slide-up {
        from { opacity: 0; transform: translateY(30px); }
        to { opacity: 1; transform: translateY(0); }
      }
      .animate-fade-in { animation: fade-in 0.5s ease-out; }
      .animate-slide-up { animation: slide-up 0.5s ease-out 0.2s both; }
      input[type="number"] { -moz-appearance: textfield; }
      input[type="number"]::-webkit-outer-spin-button,
      input[type="number"]::-webkit-inner-spin-button { -webkit-appearance: none; margin: 0; }
    `;
    document.head.appendChild(style);
    
    const handleWheel = (e) => {
      if (e.target.type === 'number') e.preventDefault();
    };
    document.addEventListener('wheel', handleWheel, { passive: false });
    
    return () => {
      document.head.removeChild(style);
      document.removeEventListener('wheel', handleWheel);
    };
  }, []);

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleKeywordToggle = (keywordId) => {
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

  // 동적 단계 생성
  const getSteps = () => {
    const idealSteps = formData.idealKeywords.map(keywordId => {
      const template = idealQuestionTemplates[keywordId];
      return {
        id: `ideal-${keywordId}`,
        question: template.question,
        type: 'select',
        icon: template.icon,
        field: template.field,
        options: template.options
      };
    });

    const termsStep = {
      id: 'terms',
      question: '서비스 이용을 위해\n약관에 동의해주세요',
      type: 'terms',
      icon: '📋',
      field: 'terms'
    };

    return [...baseSteps, ...idealSteps, termsStep];
  };

  const steps = getSteps();
  const currentStepData = steps[currentStep];

  const isStepComplete = () => {
    if (currentStepData.type === 'keywords') {
      return formData.idealKeywords.length > 0;
    }
    if (currentStepData.type === 'location') {
      return formData.location && formData.locationDetail;
    }
    if (currentStepData.type === 'terms') {
      return formData.serviceAgree && formData.privacyAgree;
    }
    if (currentStepData.id === 'confirmPassword') {
      return formData.confirmPassword && formData.confirmPassword === formData.password;
    }
    
    const value = formData[currentStepData.field];
    return value && value.toString().trim() !== '';
  };

  const nextStep = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      router.push('/signup/matchingtest')
      console.log('회원가입 완료!', formData);
    }
  };

  const prevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const renderStepContent = () => {
    const progress = ((currentStep + 1) / steps.length) * 100;

    return (
      <div className="h-full flex flex-col">
        {/* Progress */}
        <div className="mb-8">
          <div className="w-full bg-white/20 rounded-full h-2">
            <div 
              className="bg-gradient-to-r from-pink-500 to-purple-500 h-2 rounded-full transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Question */}
        <div className="flex-1 flex flex-col justify-center">
          <div className="text-center mb-8 animate-fade-in">
            <div className="text-5xl mb-6">{currentStepData.icon}</div>
            <h2 className="text-3xl font-bold text-white mb-4 leading-tight whitespace-pre-line">
              {currentStepData.question}
            </h2>
            {currentStepData.placeholder && currentStepData.type !== 'select' && currentStepData.type !== 'location' && currentStepData.type !== 'terms' && currentStepData.type !== 'keywords' && (
              <p className="text-gray-300 text-lg">{currentStepData.placeholder}</p>
            )}
          </div>

          <div className="space-y-4 animate-slide-up">
            {currentStepData.type === 'keywords' ? (
              <div className="space-y-6">
                <p className="text-center text-gray-300 mb-6">{currentStepData.subtitle}</p>
                <div className="grid grid-cols-2 gap-4">
                  {currentStepData.keywords.map((keyword) => (
                    <button
                      key={keyword.id}
                      onClick={() => handleKeywordToggle(keyword.id)}
                      disabled={!formData.idealKeywords.includes(keyword.id) && formData.idealKeywords.length >= 3}
                      className={`p-6 rounded-2xl text-center transition-all duration-200 backdrop-blur-md border relative overflow-hidden ${
                        formData.idealKeywords.includes(keyword.id)
                          ? `bg-gradient-to-br ${keyword.color} text-white transform scale-[1.02] shadow-lg border-white/30`
                          : formData.idealKeywords.length >= 3
                            ? 'bg-gray-700/60 text-gray-500 cursor-not-allowed border-gray-600/50'
                            : 'bg-white/10 text-white hover:bg-white/20 hover:scale-[1.02] border-white/20'
                      }`}
                    >
                      <div className="text-3xl mb-3">{keyword.icon}</div>
                      <div className="font-medium text-sm">{keyword.label}</div>
                      {formData.idealKeywords.includes(keyword.id) && (
                        <div className="absolute top-2 right-2 w-6 h-6 bg-white/20 rounded-full flex items-center justify-center">
                          <Check className="w-4 h-4 text-white" />
                        </div>
                      )}
                    </button>
                  ))}
                </div>
                {formData.idealKeywords.length > 0 && (
                  <div className="mt-6 text-center">
                    <button
                      onClick={() => setTimeout(() => nextStep(), 300)}
                      className="w-full bg-gradient-to-r from-pink-600 to-purple-600 text-white py-4 rounded-2xl font-semibold hover:shadow-lg transform hover:scale-[1.02] transition-all duration-200"
                    >
                      선택 완료 ({formData.idealKeywords.length}/3)
                    </button>
                  </div>
                )}
              </div>
            ) : currentStepData.type === 'location' ? (
              <div className="space-y-4">
                {!formData.location && (
                  <div className="space-y-3">
                    <p className="text-center text-gray-300 mb-4">시/도를 선택해주세요</p>
                    {currentStepData.provinces.map((province) => (
                      <button
                        key={province}
                        onClick={() => handleInputChange('location', province)}
                        className="w-full p-4 text-left rounded-2xl bg-white/10 hover:bg-white/20 text-white transition-all duration-200 backdrop-blur-md border border-white/20"
                      >
                        {province}
                      </button>
                    ))}
                  </div>
                )}
                
                {formData.location && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between mb-4">
                      <p className="text-gray-300">{formData.location}의 어느 지역인가요?</p>
                      <button
                        onClick={() => {
                          handleInputChange('location', '');
                          handleInputChange('locationDetail', '');
                        }}
                        className="text-sm text-pink-400 hover:text-pink-300"
                      >
                        시/도 변경
                      </button>
                    </div>
                    {locationOptions[formData.location]?.map((district) => (
                      <button
                        key={district}
                        onClick={() => {
                          handleInputChange('locationDetail', district);
                          setTimeout(() => nextStep(), 300);
                        }}
                        className={`w-full p-4 text-left rounded-2xl transition-all duration-200 backdrop-blur-md border ${
                          formData.locationDetail === district
                            ? 'bg-pink-600 text-white transform scale-[1.02] border-pink-500'
                            : 'bg-white/10 hover:bg-white/20 text-white border-white/20'
                        }`}
                      >
                        {district}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ) : currentStepData.type === 'select' ? (
              <div className="space-y-3">
                {currentStepData.options.map((option) => (
                  <button
                    key={option}
                    onClick={() => {
                      handleInputChange(currentStepData.field, option);
                      setTimeout(() => nextStep(), 300);
                    }}
                    className={`w-full p-4 text-left rounded-2xl transition-all duration-200 backdrop-blur-md border ${
                      formData[currentStepData.field] === option
                        ? 'bg-pink-600 text-white transform scale-[1.02] border-pink-500'
                        : 'bg-white/10 hover:bg-white/20 text-white border-white/20'
                    }`}
                  >
                    {option}
                  </button>
                ))}
              </div>
            ) : currentStepData.type === 'terms' ? (
              <div className="space-y-4">
                {[
                  { id: 'serviceAgree', label: '서비스 이용약관 동의', required: true },
                  { id: 'privacyAgree', label: '개인정보 수집 및 이용 동의', required: true },
                  { id: 'marketingAgree', label: '마케팅 정보 수신 동의', required: false }
                ].map((item) => (
                  <div key={item.id} 
                    className="flex items-center space-x-4 cursor-pointer p-4 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 hover:bg-white/20 transition-all duration-200"
                    onClick={() => {
                      const newValue = !formData[item.id];
                      handleInputChange(item.id, newValue);
                      
                      setTimeout(() => {
                        const updatedFormData = { ...formData, [item.id]: newValue };
                        if (updatedFormData.serviceAgree && updatedFormData.privacyAgree) {
                          nextStep();
                        }
                      }, 300);
                    }}
                  >
                    <div className="relative">
                      <input
                        type="checkbox"
                        checked={formData[item.id]}
                        onChange={() => {}}
                        className="sr-only"
                      />
                      <div className={`w-6 h-6 rounded border-2 flex items-center justify-center transition-all duration-200 ${
                        formData[item.id] ? 'bg-pink-500 border-pink-500' : 'border-gray-500'
                      }`}>
                        {formData[item.id] && <Check className="w-4 h-4 text-white" />}
                      </div>
                    </div>
                    <div className="flex-1">
                      <span className={`${item.required ? 'text-white' : 'text-gray-300'}`}>
                        {item.label}
                        {item.required && <span className="text-pink-400 ml-1">(필수)</span>}
                        {!item.required && <span className="text-gray-500 ml-1">(선택)</span>}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : currentStepData.type === 'textarea' ? (
              <textarea
                placeholder={currentStepData.placeholder}
                value={formData[currentStepData.field]}
                onChange={(e) => handleInputChange(currentStepData.field, e.target.value)}
                rows={6}
                className="w-full px-6 py-4 bg-white/10 backdrop-blur-md border-2 border-white/20 rounded-2xl focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-pink-500 transition-all duration-200 resize-none text-lg text-white placeholder-gray-400"
                autoFocus
              />
            ) : currentStepData.hasVerification ? (
              <div className="space-y-4">
                <div className="flex space-x-2">
                  <div className="relative flex-1">
                    <Phone className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type={currentStepData.type}
                      placeholder={currentStepData.placeholder}
                      value={formData[currentStepData.field]}
                      onChange={(e) => handleInputChange(currentStepData.field, e.target.value)}
                      className="w-full pl-12 pr-4 py-5 bg-white/10 backdrop-blur-md border-2 border-white/20 rounded-2xl focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-pink-500 transition-all duration-200 text-lg text-white placeholder-gray-400"
                      autoFocus
                    />
                  </div>
                  <button className="px-6 py-5 bg-gradient-to-r from-pink-600 to-purple-600 text-white rounded-2xl font-medium hover:from-pink-700 hover:to-purple-700 transition-colors duration-200 whitespace-nowrap">
                    인증
                  </button>
                </div>
                <input
                  type="text"
                  placeholder="인증번호 입력"
                  value={formData.verificationCode}
                  onChange={(e) => handleInputChange('verificationCode', e.target.value)}
                  className="w-full px-6 py-5 bg-white/10 backdrop-blur-md border-2 border-white/20 rounded-2xl focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-pink-500 transition-all duration-200 text-lg text-center text-white placeholder-gray-400"
                />
              </div>
            ) : (
              <div className="relative">
                {currentStepData.type === 'password' ? (
                  <>
                    <Lock className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type={currentStepData.field === 'password' ? (showPassword ? 'text' : 'password') : (showConfirmPassword ? 'text' : 'password')}
                      placeholder={currentStepData.placeholder}
                      value={formData[currentStepData.field]}
                      onChange={(e) => handleInputChange(currentStepData.field, e.target.value)}
                      className="w-full pl-12 pr-12 py-5 bg-white/10 backdrop-blur-md border-2 border-white/20 rounded-2xl focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-pink-500 transition-all duration-200 text-lg text-white placeholder-gray-400"
                      autoFocus
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (currentStepData.field === 'password') {
                          setShowPassword(!showPassword);
                        } else {
                          setShowConfirmPassword(!showConfirmPassword);
                        }
                      }}
                      className="absolute right-4 top-1/2 transform -translate-y-1/2"
                    >
                      {(currentStepData.field === 'password' ? showPassword : showConfirmPassword) ? 
                        <EyeOff className="w-5 h-5 text-gray-400" /> : 
                        <Eye className="w-5 h-5 text-gray-400" />
                      }
                    </button>
                  </>
                ) : currentStepData.type === 'email' ? (
                  <>
                    <Mail className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type={currentStepData.type}
                      placeholder={currentStepData.placeholder}
                      value={formData[currentStepData.field]}
                      onChange={(e) => handleInputChange(currentStepData.field, e.target.value)}
                      className="w-full pl-12 pr-6 py-5 bg-white/10 backdrop-blur-md border-2 border-white/20 rounded-2xl focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-pink-500 transition-all duration-200 text-lg text-white placeholder-gray-400"
                      autoFocus
                    />
                  </>
                ) : currentStepData.type === 'text' && (currentStepData.field === 'name' || currentStepData.field === 'id') ? (
                  <>
                    <User className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type={currentStepData.type}
                      placeholder={currentStepData.placeholder}
                      value={formData[currentStepData.field]}
                      onChange={(e) => handleInputChange(currentStepData.field, e.target.value)}
                      className="w-full pl-12 pr-6 py-5 bg-white/10 backdrop-blur-md border-2 border-white/20 rounded-2xl focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-pink-500 transition-all duration-200 text-lg text-white placeholder-gray-400"
                      autoFocus
                    />
                  </>
                ) : (
                  <input
                    type={currentStepData.type}
                    placeholder={currentStepData.placeholder}
                    value={formData[currentStepData.field]}
                    onChange={(e) => handleInputChange(currentStepData.field, e.target.value)}
                    onWheel={(e) => e.preventDefault()}
                    className="w-full px-6 py-5 bg-white/10 backdrop-blur-md border-2 border-white/20 rounded-2xl focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-pink-500 transition-all duration-200 text-lg text-center text-white placeholder-gray-400"
                    autoFocus
                  />
                )}
                {currentStepData.unit && (
                  <span className="absolute right-6 top-1/2 transform -translate-y-1/2 text-gray-400 text-lg">
                    {currentStepData.unit}
                  </span>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Bottom Next Button for Input Types */}
        {(currentStepData.type === 'text' || currentStepData.type === 'number' || currentStepData.type === 'email' || currentStepData.type === 'password' || currentStepData.type === 'tel' || currentStepData.type === 'textarea' || currentStepData.hasVerification) && 
         formData[currentStepData.field] && formData[currentStepData.field].toString().trim() !== '' && (
          <div className="mt-8 animate-slide-up">
            <button
              onClick={nextStep}
              disabled={!isStepComplete()}
              className={`w-full py-4 rounded-2xl font-semibold transition-all duration-200 ${
                isStepComplete()
                  ? 'bg-gradient-to-r from-pink-600 to-purple-600 text-white hover:shadow-lg transform hover:scale-[1.02]'
                  : 'bg-gray-700/60 text-gray-400 cursor-not-allowed'
              }`}
            >
              {currentStep === steps.length - 1 ? '가입완료' : '다음'}
            </button>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900 flex flex-col max-w-md mx-auto relative overflow-hidden">
      {/* Background Hearts */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <Heart className="absolute top-20 left-8 text-pink-400/20 w-6 h-6 animate-pulse" />
        <Heart className="absolute top-40 right-6 text-purple-400/30 w-8 h-8 animate-bounce" style={{animationDelay: '1s'}} />
        <Heart className="absolute bottom-32 right-8 text-indigo-400/20 w-5 h-5 animate-bounce" style={{animationDelay: '0.5s'}} />
      </div>

      {/* Header */}
      <Header 
        currentStep={currentStep}
        onPrevStep={prevStep}
        onNextStep={nextStep}
        canGoPrev={currentStep > 0}
        canGoNext={isStepComplete()}
        totalSteps={steps.length}
      />

      {/* Main Content */}
      <main className="flex-1 px-6 py-6 relative z-10">
        {renderStepContent()}
      </main>
    </div>
  );
};

export default SignupFlow;