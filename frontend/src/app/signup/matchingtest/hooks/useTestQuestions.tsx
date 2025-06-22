// src/app/signup/matchingtest/hooks/useTestQuestions.ts
'use client'

export const useTestQuestions = () => {
  const questions = [
    {
      id: 'first_impression',
      question: '새로운 사람과 첫 만남에서\n가장 먼저 눈에 들어오는 것은?',
      icon: '👁️',
      options: [
        { 
          id: 'a', 
          text: '품격 있는 외모와 차림새', 
          desc: '역시 첫인상이 중요하다' 
        },
        { 
          id: 'b', 
          text: '대화하는 방식과 눈빛', 
          desc: '그 사람의 진짜 모습이 보인다' 
        },
        { 
          id: 'c', 
          text: '안정적이고 신뢰할 만한 분위기', 
          desc: '현실적인 부분도 고려해야지' 
        }
      ]
    },
    {
      id: 'ideal_partner',
      question: '이상적인 파트너를\n선택한다면?',
      icon: '💕',
      purpose: '외형적 매력 vs 내면적 호환성 vs 실용적 조건의 우선순위',
      options: [
        { 
          id: 'a', 
          text: '나이에 상관없이 여전히 매력적이고 활력 넘치는 분' 
        },
        { 
          id: 'b', 
          text: '인생 가치관이 비슷하고 깊이 있는 대화가 통하는 분' 
        },
        { 
          id: 'c', 
          text: '경제적으로 안정되고 인생 설계가 확실한 분' 
        }
      ]
    },
    {
      id: 'profile_priority',
      question: '온라인 데이팅 프로필에서\n가장 중요하게 보는 부분은?',
      icon: '📱',
      purpose: '첫인상 형성 시 중점 요소',
      options: [
        { 
          id: 'a', 
          text: '사진', 
          desc: '자연스럽고 진솔한 모습이 담겨 있는지' 
        },
        { 
          id: 'b', 
          text: '자기소개 글', 
          desc: '교양과 인품이 드러나는 문장력' 
        },
        { 
          id: 'c', 
          text: '기본 정보', 
          desc: '학력, 직업, 거주지 등 현실적 조건들' 
        }
      ]
    },
    {
      id: 'date_conflict',
      question: '첫 데이트에서 상대방이\n30분 늦었을 때 당신의 반응은?',
      icon: '⏰',
      options: [
        { 
          id: 'a', 
          text: '"교통이 복잡했나 보네요. 괜찮습니다"', 
          desc: '여유롭게 이해한다' 
        },
        { 
          id: 'b', 
          text: '"좀 걱정했어요. 연락 주셨으면 좋았을 텐데..."', 
          desc: '솔직한 마음을 표현한다' 
        },
        { 
          id: 'c', 
          text: '특별한 언급 없이 넘어간다', 
          desc: '굳이 문제 삼고 싶지 않다' 
        }
      ]
    },
    {
      id: 'love_expression',
      question: '사랑하는 마음을\n가장 잘 표현하는 방법은?',
      icon: '💝',
      options: [
        { 
          id: 'a', 
          text: '"고맙습니다", "사랑해요" 진심을 담은 말로 표현하기' 
        },
        { 
          id: 'b', 
          text: '바쁜 일상 속에서도 함께하는 소중한 시간 만들기' 
        },
        { 
          id: 'c', 
          text: '자연스러운 스킨십으로 따뜻한 마음 전하기' 
        }
      ]
    }
  ];

  return questions;
};