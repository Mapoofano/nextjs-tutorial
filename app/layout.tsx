import '@/app/ui/global.css';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'همراه من',
  description: 'پیشنهادهای آماده برای انجام ساده‌تر کارهای روزمره',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fa" dir="rtl">
      <body>{children}</body>
    </html>
  );
}
