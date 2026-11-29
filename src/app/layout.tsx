import type { Metadata } from 'next';
import './globals.css';
import { ThemeProvider } from '@/context/ThemeContext';
import { LanguageProvider } from '@/context/LanguageContext';
import { UserRoleProvider } from '@/context/UserRoleContext';

export const metadata: Metadata = {
  title: 'HRM Pro — Quản lý Nghỉ phép & Tăng ca (UI/UX Prototype)',
  description:
    'Hệ thống quản lý nghỉ phép và tăng ca có quy trình phê duyệt nhiều cấp, tích hợp Chatbot AI.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="vi" suppressHydrationWarning>
      <body className="min-h-screen bg-background font-sans antialiased">
        <ThemeProvider>
          <LanguageProvider>
            <UserRoleProvider>
              {children}
            </UserRoleProvider>
          </LanguageProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
