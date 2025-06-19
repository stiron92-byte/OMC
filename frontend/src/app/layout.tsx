// src/app/layout.tsx - App Router의 루트 레이아웃
import { AuthProvider } from './login/store/AuthContext';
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
          {children}
          <NotificationContainer />
        </AuthProvider>
      </body>
    </html>
  );
}