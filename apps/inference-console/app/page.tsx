import { headers } from 'next/headers';
import { AdminConsole } from '@/components/AdminConsole';
import { SignInPanel } from '@/components/SignInPanel';
import { uiPalette, uiTokens } from '@hashpass/ui/tokens';
import { Text, View } from 'react-native';
import { resolveInferenceSession } from '@/lib/server/auth';
import { resolveProjectAccountSession } from '@/lib/server/project-auth';
import { loadAdminConsoleSnapshot } from '@/lib/server/admin-console';
import { ProjectConsole } from '@/components/ProjectConsole';
import type { HomePageProps } from './types/HomePage.types';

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

export default async function HomePage({ searchParams }: HomePageProps) {
  const params = await searchParams;
  const projectLoginOnly = params?.project_login === '1';
  const continueParam = typeof params?.continue === 'string' ? params.continue : undefined;
  if (projectLoginOnly) return <SignInPanel projectLoginOnly continueTo={continueParam} />;

  let session: Awaited<ReturnType<typeof resolveInferenceSession>>;
  try {
    const requestHeaders = await headers();
    session = await resolveInferenceSession(new Request('http://localhost/', { headers: new Headers(requestHeaders) }));
  } catch { session = null; }

  if (session) {
    if (continueParam) {
      try {
        const requestHeaders = await headers();
        const projectSession = await resolveProjectAccountSession(new Request('http://localhost/', { headers: new Headers(requestHeaders) }));
        if (projectSession) return <ProjectConsole csrfToken={projectSession.csrfToken} project={{ id: projectSession.projectId, slug: projectSession.projectSlug, name: projectSession.projectName }} username={projectSession.username} mustChangePassword={projectSession.mustChangePassword} continueTo={continueParam} />;
      } catch {
        return <Unavailable title="Console temporarily unavailable" message="Project account or workspace storage could not be checked. Try again shortly." />;
      }
    }
    try {
      const snapshot = await loadAdminConsoleSnapshot();
      return <AdminConsole initialSnapshot={snapshot} user={{ email: session.email, globalAdmin: session.globalAdmin }} csrfToken={session.csrfToken} />;
    } catch {
      return <Unavailable title="Workspace temporarily unavailable" message="Your HASHPASS session is active, but workspace data could not be read. Try again shortly." />;
    }
  }

  try {
    const requestHeaders = await headers();
    const projectSession = await resolveProjectAccountSession(new Request('http://localhost/', { headers: new Headers(requestHeaders) }));
    if (projectSession) return <ProjectConsole csrfToken={projectSession.csrfToken} project={{ id: projectSession.projectId, slug: projectSession.projectSlug, name: projectSession.projectName }} username={projectSession.username} mustChangePassword={projectSession.mustChangePassword} continueTo={continueParam} />;
  } catch {
    return <Unavailable title="Console temporarily unavailable" message="Project account or workspace storage could not be checked. Try again shortly." />;
  }
  return <SignInPanel />;
}
