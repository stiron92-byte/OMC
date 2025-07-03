// src/app/signup/hooks/useIdealQuestionTemplates.ts
'use client'

export const useIdealQuestionTemplates = () => {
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
    
    has_children: { 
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
    
    education: { 
      question: '선호하는 상대방의\n학력은?', 
      icon: '🎓', 
      field: 'idealEducation', 
      options: ['고등학교 졸업', '전문대학 졸업', '대학교 졸업', '대학원 졸업', '박사 학위', '학력 상관없음'] 
    },
    
    smoking: { 
      question: '선호하는 상대방의\n흡연 여부는?', 
      icon: '🚭', 
      field: 'idealSmoking', 
      options: ['비흡연자', '가끔 흡연', '흡연자', '흡연 상관없음'] 
    },
    
    drinking: { 
      question: '선호하는 상대방의\n음주 여부는?', 
      icon: '🍷', 
      field: 'idealDrinking', 
      options: ['금주', '가끔 음주', '자주 음주', '음주 상관없음'] 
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
    
    job: { 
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

  return idealQuestionTemplates;
};