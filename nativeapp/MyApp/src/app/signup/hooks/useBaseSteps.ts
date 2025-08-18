// src/app/signup/hooks/useBaseSteps.ts - 기본 회원가입 스텝 정의
import { useHeightWeightData } from './useHeightWeightData';
import { useEducationOptions } from './useEducationOptions';
import { useIncomeOptions } from './useIncomeOptions';
import { useMaritalStatusOptions } from './useMaritalStatusOptions';
import { useChildrenStatusOptions } from './useChildrenStatusOptions';
import { useReligionOptions } from './useReligionOptions';
import { useSmokingOptions } from './useSmokingOptions';
import { useDrinkingOptions } from './useDrinkingOptions';
import { useLocationOptions } from './useLocationOptions';
import { useJobOptions } from './useJobOptions';

export const useBaseSteps = () => {
  const { heightOptions, weightOptions } = useHeightWeightData();
  const { educationOptions } = useEducationOptions();
  const { incomeOptions } = useIncomeOptions();
  const { maritalStatusData } = useMaritalStatusOptions();
  const { childrenStatusData } = useChildrenStatusOptions();
  const { religionData } = useReligionOptions();
  const { smokingData } = useSmokingOptions();
  const { drinkingData } = useDrinkingOptions();
  const { primaryLocations } = useLocationOptions();
  const { primaryJobs } = useJobOptions();

  const baseSteps = [
    {
      id: 'name',
      question: '고객님 성함이\n어떻게 되세요?',
      type: 'text',
      placeholder: '실명을 입력해주세요',
      icon: '👋',
      field: 'name',
    },
    {
      id: 'gender',
      question: '고객님 성별을\n선택해주세요',
      type: 'select',
      icon: '👩‍❤️‍👨',
      field: 'gender',
      options: [
        { display: '남성', value: 'male' },
        { display: '여성', value: 'female' },
      ],
    },
    {
      id: 'user_id',
      question: '사용하실\n아이디를 입력해주세요',
      type: 'text',
      placeholder: '영문, 숫자 조합 6자 이상',
      icon: '🆔',
      field: 'user_id',
    },
    {
      id: 'password',
      question: '안전한 비밀번호를\n설정해주세요',
      type: 'password',
      placeholder: '영문, 숫자, 특수문자 조합 8자 이상',
      icon: '🔒',
      field: 'password',
    },
    {
      id: 'confirmPassword',
      question: '비밀번호를\n다시 한번 입력해주세요',
      type: 'password',
      placeholder: '위와 동일하게 입력해주세요',
      icon: '🔒',
      field: 'confirmPassword',
    },
    {
      id: 'nickname',
      question: '사용하실\n닉네임을 입력해주세요',
      type: 'text',
      placeholder: '다른 사용자에게 보여질 이름',
      icon: '😊',
      field: 'nickname',
    },
    {
      id: 'phone_number',
      question: '휴대폰 번호를\n입력해주세요',
      type: 'tel',
      placeholder: '01012345678',
      icon: '📱',
      field: 'phone_number',
      hasVerification: true,
    },
    {
      id: 'birthdate',
      question: '생년월일을\n입력해주세요',
      type: 'number',
      placeholder: '주민번호 앞 6자리 (예: 650130)',
      icon: '📅',
      field: 'birthdate',
    },
    {
      id: 'height',
      question: '키가\n어떻게 되세요?',
      type: 'select',
      icon: '📏',
      field: 'height',
      options: heightOptions,
    },
    {
      id: 'weight',
      question: '몸무게가\n어떻게 되세요?',
      type: 'select',
      icon: '⚖️',
      field: 'weight',
      options: weightOptions,
    },
    {
      id: 'location',
      question: '어디에\n살고 계세요?',
      type: 'location',
      icon: '📍',
      field: 'location',
      primaryOptions: primaryLocations,
    },
    {
      id: 'job',
      question: '어떤 일을\n하고 계세요?',
      type: 'job',
      icon: '💼',
      field: 'job',
      primaryOptions: primaryJobs,
    },
    {
      id: 'education',
      question: '최종 학력을\n선택해주세요',
      type: 'select',
      icon: '🎓',
      field: 'education',
      options: educationOptions,
    },
    {
      id: 'income',
      question: '연소득이\n어떻게 되세요?',
      type: 'select',
      icon: '💰',
      field: 'income',
      options: incomeOptions,
    },
    {
      id: 'maritalStatus',
      question: '결혼 경험이\n있으신가요?',
      type: 'select',
      icon: '💒',
      field: 'maritalStatus',
      options: maritalStatusData,
    },
    {
      id: 'has_children',
      question: '자녀가\n있으신가요?',
      type: 'select',
      icon: '👶',
      field: 'has_children',
      options: childrenStatusData,
    },
    {
      id: 'religion',
      question: '종교가\n있으신가요?',
      type: 'select',
      icon: '🙏',
      field: 'religion',
      options: religionData,
    },
    {
      id: 'smoking',
      question: '흡연을\n하시나요?',
      type: 'select',
      icon: '🚭',
      field: 'smoking',
      options: smokingData,
    },
    {
      id: 'drinking',
      question: '음주는 어느 정도\n하시나요?',
      type: 'select',
      icon: '🍷',
      field: 'drinking',
      options: drinkingData,
    },
    {
      id: 'hobby',
      question: '취미가\n무엇인가요?',
      type: 'text',
      placeholder: '영화감상, 운동, 독서 등',
      icon: '🎮',
      field: 'hobby',
    },
    {
      id: 'profilePhoto',
      question: '프로필 사진을\n등록해주세요',
      type: 'photo',
      icon: '📸',
      field: 'profilePhoto',
    },
    {
      id: 'idealKeywords',
      question: '상대방에게 관심있는\n키워드를 선택해주세요',
      type: 'keywords',
      icon: '💕',
      field: 'idealKeywords',
      subtitle: '관심 있는 조건을 1개 이상 선택해주세요 (최대 3개)',
    },
  ];

  return baseSteps;
};
