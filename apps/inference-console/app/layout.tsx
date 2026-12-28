import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'HASHPASS Inference Console',
  description: 'Manage provider connections, model profiles, project access, and service health with HASHPASS.',
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        {children}
      </body>
    </html>
  );
}
