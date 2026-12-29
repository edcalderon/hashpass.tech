import type { Metadata } from 'next';
import appPackage from '../package.json';
import { uiPalette, uiTokens } from '@hashpass/ui/tokens';
import './globals.css';

export const metadata: Metadata = {
  title: 'HASHPASS Inference Console',
  description: 'Sign in to HASHPASS Inference Console.',
  referrer: 'no-referrer',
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
            <a
              href="https://hashpass.club/documentation/developers/inference-api"
              aria-label="Inference API and MCP documentation"
              style={{ color: palette.accent, fontSize: uiTokens.type.caption, fontWeight: '600', textDecorationLine: 'underline' }}
            >
              Inference documentation
            </a>
            <span style={{ color: palette.muted, fontSize: uiTokens.type.caption }}>
              v{version}
            </span>
          </footer>
        </div>
      </body>
    </html>
  );
}
