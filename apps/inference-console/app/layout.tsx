import type { Metadata } from 'next';
import appPackage from '../package.json';
import { uiPalette, uiTokens } from '@hashpass/ui/tokens';
import './globals.css';

export const metadata: Metadata = {
  title: 'HASHPASS Inference Console',
  description: 'Manage provider connections, model profiles, project access, and service health with HASHPASS.',
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const palette = uiPalette('light');
  const version = process.env.INFERENCE_CONSOLE_VERSION ?? appPackage.version;

  return (
    <html lang="en">
      <body>
        <div className="console-shell">
          <main className="console-main">{children}</main>
          <footer
            className="console-version-footer"
            aria-label={`HASHPASS Inference Console version ${version}`}
            style={{ backgroundColor: palette.canvas, borderTopColor: palette.border }}
          >
            <span style={{ color: palette.text, fontSize: uiTokens.type.caption, fontWeight: '700', letterSpacing: 1 }}>
              HASHPASS · INFERENCE CONSOLE
            </span>
            <span style={{ color: palette.muted, fontSize: uiTokens.type.caption }}>
              v{version}
            </span>
          </footer>
        </div>
      </body>
    </html>
  );
}
