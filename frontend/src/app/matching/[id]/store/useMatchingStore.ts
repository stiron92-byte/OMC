import { create } from 'zustand';

export interface MatchedProfile {
  name: string;
  age: number;
  location: string;
  job: string;
  education: string;
  height: string;
  religion: string;
  smoking: string;
  drinking: string;
  hobby: string;
  introduction: string;
  images: string[];
  compatibility: number;
}

interface MatchingState {
  matchedProfiles: Record<string, MatchedProfile>;
  getMatchedProfile: (matchId: string) => MatchedProfile;
  setMatchedProfile: (matchId: string, profile: MatchedProfile) => void;
}

export const useMatchingStore = create<MatchingState>((set, get) => ({
  matchedProfiles: {
    // 기본 더미 데이터
    'default': {
      name: '지현',
      age: 28,
      location: '서울 강남구',
      job: '마케터',
      education: '연세대학교',
      height: '165cm',
      religion: '무교',
      smoking: '비흡연',
      drinking: '가끔',
      hobby: '여행, 요리, 영화감상',
      introduction: '긍정적이고 활발한 성격으로 새로운 사람들과의 만남을 즐깁니다. 여행을 통해 다양한 문화를 경험하는 것을 좋아하고, 맛있는 음식을 만드는 것도 취미 중 하나예요!',
      images: ['https://images.unsplash.com/photo-1475823678248-624fc6f85785?q=80&w=2940&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D?w=400'],
      compatibility: 98
    }
  },

  getMatchedProfile: (matchId: string) => {
    const { matchedProfiles } = get();
    return matchedProfiles[matchId] || matchedProfiles['default'];
  },

  setMatchedProfile: (matchId: string, profile: MatchedProfile) => {
    set((state) => ({
      matchedProfiles: {
        ...state.matchedProfiles,
        [matchId]: profile
      }
    }));
  }
}));