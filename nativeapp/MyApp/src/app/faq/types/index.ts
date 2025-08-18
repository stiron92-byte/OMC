export interface FAQ {
  faq_id: number;
  title: string;
  content: string;
  category: string | null;
  is_active: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface FAQListResponse {
  total_count: number;
  faqs: FAQ[];
} 