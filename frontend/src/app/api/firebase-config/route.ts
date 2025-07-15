// app/api/firebase-config/route.ts
import { NextResponse } from 'next/server';

export async function GET() {
  try {
    // 환경변수에서 Firebase 설정 가져오기
    const firebaseConfig = {
      apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
      authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
      projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
      storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
      messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
      appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
    };

    // 필수 설정값 확인
    if (!firebaseConfig.projectId) {
      return NextResponse.json(
        { error: 'Firebase 설정이 완료되지 않았습니다.' },
        { status: 500 }
      );
    }

    return NextResponse.json(firebaseConfig);
  } catch (error) {
    console.error('Firebase 설정 가져오기 실패:', error);
    return NextResponse.json(
      { error: '설정 가져오기 실패' },
      { status: 500 }
    );
  }
} 