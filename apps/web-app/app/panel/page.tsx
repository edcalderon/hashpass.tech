'use client';

import Link from 'next/link';
import { useTranslation } from '@hashpass/i18n';
import { Footer } from '../components/Footer';
import { Navbar } from '../components/Navbar';
import { useSession } from '../components/SessionProvider';
import { OrganizerWorkspace } from './OrganizerWorkspace';

export default function PanelPage() {
  const { t } = useTranslation('panel');
  const { user, isLoading } = useSession();

  if (!isLoading && user) {
    return <OrganizerWorkspace user={user} />;
  }

  return (
    <div style={{ minHeight: '100dvh', display: 'flex', flexDirection: 'column', background: 'var(--bg-canvas)' }}>
      <Navbar showMarketingLinks={false} hasHero={false} />
      <main
        style={{
          flex: '1 0 auto',
          maxWidth: 720,
          margin: '0 auto',
          padding: 'clamp(120px, 14vw, 160px) 24px 80px',
        }}
      >
        {isLoading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '60px 0' }}>
            <div
              aria-hidden
              style={{
                width: 28,
                height: 28,
                borderRadius: '50%',
                border: '3px solid var(--border)',
                borderTopColor: 'var(--accent)',
                animation: 'panel-spin 0.8s linear infinite',
              }}
            />
          </div>
        ) : (
          <div style={{ textAlign: 'center' }}>
            <h1 style={{
              fontSize: 'clamp(22px, 3.5vw, 28px)',
              fontWeight: 700,
              color: 'var(--text-primary)',
              margin: '0 0 10px',
              fontFamily: 'var(--font-display)',
            }}>
              {t('signInRequiredTitle')}
            </h1>
            <p style={{ fontSize: 15, color: 'var(--text-secondary)', margin: '0 0 24px', lineHeight: 1.6 }}>
              {t('signInRequiredBody')}
            </p>
            <Link
              href="/"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                padding: '11px 22px',
                borderRadius: 12,
                background: 'var(--accent)',
                color: '#ffffff',
                fontSize: 14,
                fontWeight: 700,
                textDecoration: 'none',
              }}
            >
              {t('backHome')}
            </Link>
          </div>
        )}
      </main>
      <Footer />
      <style>{`@keyframes panel-spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
