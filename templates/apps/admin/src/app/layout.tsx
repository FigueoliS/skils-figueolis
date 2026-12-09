import type { Metadata } from 'next';
import './theme.css';
import './globals.css';
import { themeScript } from '@/components/theme/ThemeToggle';

export const metadata: Metadata = {
  title: '{{NAME}}',
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <head>
        {/* The saved theme, before the first paint. */}
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-screen bg-paper font-sans text-slate-900 antialiased">{children}</body>
    </html>
  );
}
