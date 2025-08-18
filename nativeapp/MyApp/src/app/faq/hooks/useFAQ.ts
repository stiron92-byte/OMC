import { useState, useEffect } from 'react';
import { httpAuth } from '../../../lib/httpClient';
import { FAQ, FAQListResponse } from '../types';

interface UseFAQReturn {
  faqs: FAQ[];
  loading: boolean;
  error: string | null;
  categories: string[];
  refetch: () => void;
}

export const useFAQ = (): UseFAQReturn => {
  const [faqs, setFaqs] = useState<FAQ[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchFAQs = async () => {
    try {
      setLoading(true);
      setError(null);
      
      console.log('📝 FAQ 데이터 조회 시작...');
      
      // include_inactive=false로 활성화된 FAQ만 가져오기
      const response = await httpAuth.get('/api/v1/admin/faq?skip=0&limit=100&include_inactive=false');

      console.log('✅ FAQ API 응답:', response);
      
      const data = response.data as FAQListResponse;
      
      // sort_order 기준으로 정렬
      const sortedFAQs = data.faqs.sort((a, b) => a.sort_order - b.sort_order);
      setFaqs(sortedFAQs);
      
      console.log('📋 정렬된 FAQ 개수:', sortedFAQs.length);
    } catch (err) {
      console.error('❌ FAQ 조회 실패:', err);
      setError('FAQ를 불러오는데 실패했습니다.');
      
      // 개발 환경에서는 더미 데이터 사용
      console.log('🔄 더미 데이터 사용');
      setFaqs(getDummyFAQs());
    } finally {
      setLoading(false);
    }
  };

  // 카테고리 목록 생성
  const categories = ['전체', ...Array.from(new Set(faqs.map(faq => faq.category).filter((category): category is string => Boolean(category))))];

  useEffect(() => {
    fetchFAQs();
  }, []);

  const refetch = () => {
    fetchFAQs();
  };

  return {
    faqs,
    loading,
    error,
    categories,
    refetch,
  };
};

// 실제 API 응답 기반 더미 데이터
const getDummyFAQs = (): FAQ[] => [
  {
    title: "식사는 하셨나요?",
    content: "밥먹고 연애하세요.",
    category: "기타",
    sort_order: 0,
    faq_id: 5,
    is_active: true,
    created_at: "2025-01-25T01:42:31",
    updated_at: "2025-01-25T01:42:31"
  },
  {
    title: "88통화로 매칭이 되나요?",
    content: "88통화 후 상대가 마음에 들면 매칭하세요.",
    category: "기능",
    sort_order: 0,
    faq_id: 4,
    is_active: true,
    created_at: "2025-01-25T01:41:51",
    updated_at: "2025-01-25T01:41:51"
  },
  {
    title: "결제는 어떻게 하나요?",
    content: "야무지게 많은 돈을 결제해주세요 카드로 하세요.",
    category: "결제",
    sort_order: 0,
    faq_id: 3,
    is_active: true,
    created_at: "2025-01-25T01:41:18",
    updated_at: "2025-01-25T01:41:18"
  },
  {
    title: "회원가입 서류는 필수인가요?",
    content: "네 회원가입에 서류는 필수입니다 내라면 내세요.",
    category: "가입",
    sort_order: 0,
    faq_id: 1,
    is_active: true,
    created_at: "2025-01-25T01:39:28",
    updated_at: "2025-01-25T01:39:28"
  },
  {
    title: "회원가입 시 거짓말해도 되나요??",
    content: "되겠냐?.",
    category: "가입",
    sort_order: 1,
    faq_id: 2,
    is_active: true,
    created_at: "2025-01-25T01:40:30",
    updated_at: "2025-01-25T01:40:30"
  }
]; 