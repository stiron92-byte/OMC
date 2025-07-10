// src/app/layout.tsx - App Router의 루트 레이아웃
import { AuthProvider } from './login/store/AuthContext';
import { FCMProvider } from '@/providers/FCMProvider';
import NotificationContainer from '@/components/NotificationContainer';
import './globals.css';

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ko">
      <body>
        <AuthProvider>
          <FCMProvider>
            {children}
            <NotificationContainer />
          </FCMProvider>
        </AuthProvider>
      </body>
    </html>
  );
}