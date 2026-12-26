import { headers } from 'next/headers';
import { AdminConsole } from '@/components/AdminConsole';
import { SignInPanel } from '@/components/SignInPanel';
import { uiPalette, uiTokens } from '@hashpass/ui/tokens';
import { Text, View } from 'react-native';
import { resolveInferenceSession } from '@/lib/server/auth';
import { loadAdminConsoleSnapshot } from '@/lib/server/admin-console';

export const dynamic = 'force-dynamic';

function Unavailable({ title, message }: { title: string; message: string }) {
  const palette = uiPalette('light');
  return (
    <View style={{ flex: 1, minHeight: '100%', justifyContent: 'center', padding: uiTokens.space.lg, backgroundColor: palette.canvas }}>
      <View style={{ width: '100%', maxWidth: 620, alignSelf: 'center', padding: uiTokens.space.xl, gap: uiTokens.space.md, backgroundColor: palette.surface, borderColor: palette.border, borderWidth: 1, borderRadius: uiTokens.radius.card }}>
        <Text accessibilityRole="header" style={{ color: palette.text, fontSize: uiTokens.type.title, fontWeight: '800' }}>{title}</Text>
        <Text style={{ color: palette.muted, fontSize: uiTokens.type.body, lineHeight: 24 }}>{message}</Text>
      </View>
    </View>
  );
}

export default async function HomePage() {
  let session: Awaited<ReturnType<typeof resolveInferenceSession>>;
  try {
    const requestHeaders = await headers();
    session = await resolveInferenceSession(new Request('http://localhost/', { headers: new Headers(requestHeaders) }));
  } catch {
    return <Unavailable title="Console temporarily unavailable" message="Hashpass identity or internal admin storage could not be checked. Try again shortly." />;
  }

  if (!session) return <SignInPanel />;
  try {
    const snapshot = await loadAdminConsoleSnapshot();
    return (
      <AdminConsole
        initialSnapshot={snapshot}
        user={{ email: session.email, globalAdmin: session.globalAdmin }}
        csrfToken={session.csrfToken}
      />
    );
  } catch {
    return <Unavailable title="Admin state is temporarily unavailable" message="Your Hashpass admin session is active, but the internal database could not be read. Try again shortly." />;
  }
}
