// src/app/profile/edit/components/ProfileEditForm.tsx
'use client'
import React, { useState, useEffect } from 'react';
import { Save, X } from 'lucide-react';
import { useRouter } from 'next/navigation';

interface ProfileData {
  children: string;
  drinking: string;
  education: string;
  financial_status: string;
  height: string;
  hobby: string;
  id_photo_url: string;
  income: string;
  job: string;
  location: string;
  marital_status: string;
  photo_match_result: string;
  profile_photo_url: string;
  religion: string;
  smoking: string;
  weight: string;
}

interface MasterData {
  locations: unknown[];
  jobCategories: unknown[];
  educationLevels: unknown[];
  incomeLevels: unknown[];
  maritalStatusTypes: unknown[];
  childrenStatusTypes: unknown[];
  religionTypes: unknown[];
  smokingTypes: unknown[];
  drinkingTypes: unknown[];
  heightRanges: unknown[];
  weightRanges: unknown[];
}

interface SelectField {
  key: keyof ProfileData;
  label: string;
  type: 'select';
  options: unknown[];
  value: string;
}

interface TextField {
  key: keyof ProfileData;
  label: string;
  type: 'text';
  value: string;
}

type FieldType = SelectField | TextField;

interface ProfileEditFormProps {
  profileData: ProfileData | null;
  masterData: MasterData | null;
  onSave: (data: ProfileData) => Promise<void>;
}

export const ProfileEditForm = ({ profileData, masterData, onSave }: ProfileEditFormProps) => {
  const [formData, setFormData] = useState<ProfileData | null>(null);
  const [saving, setSaving] = useState(false);
  const [formKey, setFormKey] = useState(0); // 강제 리렌더링을 위한 key
  const router = useRouter();

  // 프로필 데이터가 로드되면 폼 데이터 초기화
  useEffect(() => {
    if (profileData) {
      console.log('🔄 초기 프로필 데이터 설정:', profileData);
      setFormData({ ...profileData });
      setFormKey(prev => prev + 1); // 폼 리렌더링 강제
    }
  }, [profileData]);

  // 입력값 변경 핸들러
  const handleChange = (field: keyof ProfileData, value: string) => {
    console.log(`📝 필드 변경: ${field} = ${value}`);
    if (formData) {
      const updatedFormData = {
        ...formData,
        [field]: value
      };
      setFormData(updatedFormData);
      console.log('📋 업데이트된 폼 데이터:', updatedFormData);
    }
  };

  // 저장 핸들러
  const handleSave = async () => {
    if (!formData) return;

    try {
      setSaving(true);
      await onSave(formData);
    } catch (error) {
      console.error('저장 실패:', error);
    } finally {
      setSaving(false);
    }
  };

  // 취소 핸들러
  const handleCancel = () => {
    router.push('/profile');
  };

  // 옵션 렌더링 헬퍼 - 각 마스터 데이터별로 올바른 키 매핑
  const renderSelectOptions = (items: unknown[], fieldKey: keyof ProfileData) => {
    if (!Array.isArray(items)) {
      console.warn('⚠️ 옵션 배열이 유효하지 않음:', items);
      return [];
    }
    
    // 각 필드별로 사용할 키 매핑 정의 (실제 API 응답 구조에 맞게)
    let codeKey = 'code';
    let nameKey = 'name';
    
    switch (fieldKey) {
      case 'location':
        codeKey = 'location_code'; // 실제: location_code: "11"
        nameKey = 'display_name';  // 실제: display_name: "서울"
        break;
      case 'job':
        codeKey = 'job_code';      // 실제: job_code
        nameKey = 'display_name';
        break;
      case 'education':
        codeKey = 'education_code'; // 실제: education_code: "01"
        nameKey = 'display_name';
        break;
      case 'income':
        codeKey = 'income_code';    // 실제: income_code: "01"
        nameKey = 'display_name';
        break;
      case 'height':
        codeKey = 'height_code';    // 실제: height_code
        nameKey = 'display_name';
        break;
      case 'weight':
        codeKey = 'weight_code';    // 실제: weight_code
        nameKey = 'display_name';
        break;
      case 'smoking':
        codeKey = 'smoking_code';   // 실제: smoking_code: "NON_SMOKER"
        nameKey = 'display_name';
        break;
      case 'drinking':
        codeKey = 'drinking_code';  // 실제: drinking_code: "NON_DRINKER"
        nameKey = 'display_name';
        break;
      case 'religion':
        codeKey = 'religion_code';  // 실제: religion_code
        nameKey = 'display_name';
        break;
      case 'marital_status':
        codeKey = 'status_code';    // 실제: status_code
        nameKey = 'display_name';
        break;
      case 'children':
        codeKey = 'children_code';  // 실제: children_code
        nameKey = 'display_name';
        break;
      default:
        codeKey = 'code';
        nameKey = 'name';
    }
    
    console.log(`🔍 ${fieldKey} 필드 렌더링 - 사용 키: code=${codeKey}, name=${nameKey}`);
    console.log(`📋 ${fieldKey} 옵션 샘플 (첫 3개):`, items.slice(0, 3));
    
    return items.map((item: unknown, index) => {
      const itemObj = item as Record<string, unknown>;
      
      // 여러 가능한 키들을 시도해서 값 찾기
      const value = itemObj[codeKey] || itemObj.code || itemObj.value || itemObj.id;
      const label = itemObj[nameKey] || itemObj.display_name || itemObj.name || itemObj.label || itemObj.description;
      
      console.log(`📝 옵션 ${index}: value="${value}", label="${label}" (codeKey: ${codeKey})`);
      
      return (
        <option key={`${fieldKey}-${value}-${index}`} value={String(value || '')}>
          {String(label || value || '')}
        </option>
      );
    });
  };

  // 타입 가드 함수
  const isSelectField = (field: FieldType): field is SelectField => {
    return field.type === 'select';
  };

  if (!formData || !masterData) {
    return (
      <div className="bg-white/10 backdrop-blur-md rounded-3xl p-6 border border-white/20">
        <div className="text-center text-white">
          데이터 로딩 중...
        </div>
      </div>
    );
  }

  const sections = [
    {
      title: '기본 정보',
      fields: [
        {
          key: 'location' as keyof ProfileData,
          label: '지역',
          type: 'select' as const,
          options: masterData.locations,
          value: formData.location
        },
        {
          key: 'job' as keyof ProfileData,
          label: '직업',
          type: 'select' as const,
          options: masterData.jobCategories,
          value: formData.job
        },
        {
          key: 'education' as keyof ProfileData,
          label: '학력',
          type: 'select' as const,
          options: masterData.educationLevels,
          value: formData.education
        },
        {
          key: 'income' as keyof ProfileData,
          label: '연소득',
          type: 'select' as const,
          options: masterData.incomeLevels,
          value: formData.income
        }
      ]
    },
    {
      title: '신체 정보',
      fields: [
        {
          key: 'height' as keyof ProfileData,
          label: '키',
          type: 'select' as const,
          options: masterData.heightRanges,
          value: formData.height
        },
        {
          key: 'weight' as keyof ProfileData,
          label: '몸무게',
          type: 'select' as const,
          options: masterData.weightRanges,
          value: formData.weight
        }
      ]
    },
    {
      title: '라이프스타일',
      fields: [
        {
          key: 'smoking' as keyof ProfileData,
          label: '흡연',
          type: 'select' as const,
          options: masterData.smokingTypes,
          value: formData.smoking
        },
        {
          key: 'drinking' as keyof ProfileData,
          label: '음주',
          type: 'select' as const,
          options: masterData.drinkingTypes,
          value: formData.drinking
        },
        {
          key: 'religion' as keyof ProfileData,
          label: '종교',
          type: 'select' as const,
          options: masterData.religionTypes,
          value: formData.religion
        }
      ]
    },
    {
      title: '가족 관계',
      fields: [
        {
          key: 'marital_status' as keyof ProfileData,
          label: '결혼 상태',
          type: 'select' as const,
          options: masterData.maritalStatusTypes,
          value: formData.marital_status
        },
        {
          key: 'children' as keyof ProfileData,
          label: '자녀',
          type: 'select' as const,
          options: masterData.childrenStatusTypes,
          value: formData.children
        }
      ]
    },
    {
      title: '기타 정보',
      fields: [
        {
          key: 'hobby' as keyof ProfileData,
          label: '취미',
          type: 'text' as const,
          value: formData.hobby
        }
      ]
    }
  ];

  return (
    <div key={formKey} className="space-y-6">
      {sections.map((section, sectionIndex) => (
        <div key={sectionIndex} className="bg-white/10 backdrop-blur-md rounded-3xl p-6 border border-white/20">
          <h2 className="text-xl font-bold text-white mb-4">{section.title}</h2>
          
          <div className="space-y-4">
            {section.fields.map((field, fieldIndex) => (
              <div key={`${field.key}-${fieldIndex}`}>
                <label className="block text-white/80 text-sm font-medium mb-2">
                  {field.label}
                </label>
                
                {isSelectField(field) ? (
                  <select
                    key={`select-${field.key}-${formKey}`}
                    value={field.value || ''}
                    onChange={(e) => {
                      console.log(`🔄 SELECT 변경: ${field.key} = ${e.target.value}`);
                      handleChange(field.key, e.target.value);
                    }}
                    className="w-full bg-white/10 border border-white/20 rounded-2xl px-4 py-3 text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="">선택하세요</option>
                    {renderSelectOptions(field.options, field.key)}
                  </select>
                ) : (
                  <input
                    key={`input-${field.key}-${formKey}`}
                    type="text"
                    value={field.value || ''}
                    onChange={(e) => handleChange(field.key, e.target.value)}
                    className="w-full bg-white/10 border border-white/20 rounded-2xl px-4 py-3 text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder={`${field.label}을(를) 입력하세요`}
                  />
                )}
              </div>
            ))}
          </div>
        </div>
      ))}

      {/* 저장/취소 버튼 */}
      <div className="flex space-x-4">
        <button
          onClick={handleSave}
          disabled={saving}
          className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 text-white py-4 rounded-2xl font-semibold hover:shadow-lg transform hover:scale-[1.02] transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
        >
          <Save className="w-5 h-5" />
          <span>{saving ? '저장 중...' : '저장하기'}</span>
        </button>

        <button
          onClick={handleCancel}
          disabled={saving}
          className="flex-1 bg-gray-600/60 text-gray-300 py-4 rounded-2xl font-semibold hover:bg-gray-600/80 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
        >
          <X className="w-5 h-5" />
          <span>취소</span>
        </button>
      </div>
    </div>
  );
}; 