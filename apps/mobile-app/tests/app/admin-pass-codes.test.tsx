/// <reference types="jest" />

import React from 'react';
import { Alert, ScrollView } from 'react-native';

import AdminPanel from '../../app/(shared)/dashboard/admin';

const mockGet = jest.fn();
const mockPost = jest.fn();
const mockSupabaseFrom = jest.fn();
const mockAlert = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
const mockAdminUser = { id: 'admin-user' };
let mockIsDark = false;
let mockAdminRouteParams: { tab?: string; eventId?: string } = {};
let mockAdminAccess: { globalRole: string | null; eventRoles: any[] } = { globalRole: 'super_admin', eventRoles: [] };
let mountedRenderer: ReturnType<typeof create> | null = null;

jest.mock('../../hooks/useTheme', () => ({
  useTheme: () => ({
    isDark: mockIsDark,
    colors: {
      primary: '#2563eb',
      background: { default: '#f8fafc', paper: '#ffffff' },
      divider: '#d1d5db',
      text: { primary: '#111827', secondary: '#4b5563', disabled: '#9ca3af' },
    },
  }),
}));
jest.mock('../../hooks/useAuth', () => ({
  useAuth: () => ({ user: mockAdminUser, isLoading: false }),
}));
jest.mock('../../lib/admin-access', () => ({
  getCurrentAdminAccess: jest.fn(async () => mockAdminAccess),
}));
jest.mock('../../lib/supabase', () => ({
  supabase: { from: (...args: unknown[]) => mockSupabaseFrom(...args) },
}));
jest.mock('../../lib/api-client', () => ({
  apiClient: { get: (...args: unknown[]) => mockGet(...args), post: (...args: unknown[]) => mockPost(...args) },
}));
jest.mock('../../lib/event-path', () => ({ resolveActiveEventId: () => 'chile2026' }));
jest.mock('expo-router', () => ({
  useRouter: () => ({ replace: jest.fn() }),
  useLocalSearchParams: () => mockAdminRouteParams,
}));
jest.mock('../../components/AdminQRScanner', () => 'AdminQRScanner');
jest.mock('../../components/admin/MarketingManager', () => 'MarketingManager');
jest.mock('../../components/LoadingScreen', () => 'LoadingScreen');
jest.mock('../../lib/vector-icons', () => ({
  MaterialIcons: 'MaterialIcons',
  NativeSafeIcon: 'NativeSafeIcon',
}));

const { act, create } = require('react-test-renderer');

const triggerPress = (node: any) => {
  const handler = node.props.onPress ?? node.props.onClick;
  if (typeof handler !== 'function') throw new Error('Expected a pressable node');
  handler();
};

const hasExactText = (renderer: ReturnType<typeof create>, expected: string) =>
  renderer.root.findAll((node: any) => {
    if (node.type !== 'Text') return false;
    const content = node.children
      .filter((child: unknown) => typeof child === 'string' || typeof child === 'number')
      .map(String)
      .join('');
    return content === expected;
  }).length > 0;

const flush = async () => {
  await act(async () => {
    await Promise.resolve();
    await Promise.resolve();
  });
};

describe('AdminPanel pass codes', () => {
  afterEach(() => {
    if (mountedRenderer) {
      act(() => {
        mountedRenderer?.unmount();
      });
    }
    mountedRenderer = null;
    jest.useRealTimers();
  });

  beforeEach(() => {
    jest.clearAllMocks();
    mockIsDark = false;
    mockAdminRouteParams = { eventId: 'chile2026' };
    mockAdminAccess = { globalRole: 'super_admin', eventRoles: [] };
    const query: any = {
      select: jest.fn(() => query),
      eq: jest.fn(() => query),
      order: jest.fn(() => query),
      limit: jest.fn(async () => ({ data: [], error: null })),
    };
    mockSupabaseFrom.mockReturnValue(query);
    mockGet.mockResolvedValue({
      success: true,
      data: {
        data: [{
          id: '8f60f5d2-5948-4df1-9670-2f9177cf2fe4',
          event_id: 'chile2026',
          label: 'Chile public promotion',
          pass_type: 'general',
          max_claims: null,
          claimed_count: 4,
          expires_at: null,
          is_active: true,
          created_at: '2026-08-01T00:00:00.000Z',
        }],
      },
    });
    mockPost.mockResolvedValue({ success: true, data: { code: 'BSL2026VIP' } });
  });

  const renderPanel = async () => {
    let renderer: ReturnType<typeof create>;
    await act(async () => {
      renderer = create(<AdminPanel />);
      await Promise.resolve();
    });
    await flush();
    mountedRenderer = renderer!;
    return renderer!;
  };

  const openPassCodes = async (renderer: ReturnType<typeof create>) => {
    const tabLabel = renderer.root.findByProps({ children: 'Codes' });
    await act(async () => {
      triggerPress(tabLabel.parent);
      await Promise.resolve();
    });
    await flush();
  };

  const makePass = (index: number) => ({
    id: `pass-${index}`,
    user_id: `user-${index}`,
    user_name: `Attendee ${index}`,
    user_email: `attendee-${index}@example.com`,
    pass_number: `PASS-${String(index).padStart(4, '0')}`,
    pass_type: 'general',
    status: 'active',
    used_meeting_requests: 0,
    max_meeting_requests: 20,
    used_boost_amount: 0,
    max_boost_amount: 300,
    created_at: '2026-12-01T12:00:00.000Z',
  });

  const loadPassRegistry = (passes: ReturnType<typeof makePass>[]) => {
    mockGet.mockImplementation((path: string) => {
      if (path.startsWith('/admin/passes?')) {
        return Promise.resolve({ success: true, data: { data: passes, nextCursor: null } });
      }
      if (path.startsWith('/admin/users?')) {
        return Promise.resolve({ success: true, data: { data: [], nextCursor: null } });
      }
      return Promise.resolve({ success: true, data: { data: [] } });
    });
  };

  it('keeps admin sections in one horizontally scrollable shared tab row', async () => {
    const renderer = await renderPanel();

    const tabScroller = renderer.root
      .findAllByType(ScrollView)
      .find((node: any) => node.props.accessibilityHint?.includes('Swipe horizontally'));

    expect(tabScroller).toBeTruthy();
    expect(tabScroller?.props.horizontal).toBe(true);
    expect(tabScroller?.props.contentContainerStyle).toBeDefined();
    expect(tabScroller?.props.nestedScrollEnabled).toBe(true);
    expect(tabScroller?.props.directionalLockEnabled).toBe(true);
    expect(tabScroller?.props.accessibilityHint).toContain('Swipe horizontally');
    expect(renderer.root.findByProps({ children: 'Codes' })).toBeTruthy();
    expect(renderer.root.findByProps({ children: 'Claims' })).toBeTruthy();
    expect(renderer.root.findAllByProps({ accessibilityRole: 'tab' }).length).toBeGreaterThan(5);
  });

  it('keeps pass sections hidden from moderators and renders admin tabs in dark mode', async () => {
    mockAdminAccess = {
      globalRole: null,
      eventRoles: [{ eventId: 'chile2026', role: 'moderator' }],
    };
    mockAdminRouteParams = { tab: 'meetings', eventId: 'chile2026' };
    const moderator = await renderPanel();

    expect(moderator.root.findByProps({ children: 'Meetings' })).toBeTruthy();
    expect(moderator.root.findAllByProps({ children: 'Passes' })).toHaveLength(0);
    expect(moderator.root.findAllByProps({ children: 'Codes' })).toHaveLength(0);
    expect(moderator.root.findAllByProps({ children: 'Claims' })).toHaveLength(0);

    act(() => moderator.unmount());
    mountedRenderer = null;
    mockAdminAccess = { globalRole: 'super_admin', eventRoles: [] };
    mockAdminRouteParams = { eventId: 'chile2026' };
    mockIsDark = true;
    const darkAdmin = await renderPanel();
    expect(darkAdmin.root.findByProps({ accessibilityLabel: 'Admin sections' })).toBeTruthy();
  });

  it('renders a pass registry card with compact attendee and usage details', async () => {
    loadPassRegistry([makePass(1)]);
    const renderer = await renderPanel();

    await act(async () => {
      triggerPress(renderer.root.findByProps({ children: 'Cards' }).parent);
      await Promise.resolve();
    });
    await flush();

    expect(renderer.root.findByProps({ children: 'PASS-0001' })).toBeTruthy();
    expect(renderer.root.findByProps({ children: 'Attendee 1' })).toBeTruthy();
    expect(renderer.root.findByProps({ children: 'attendee-1@example.com' })).toBeTruthy();
    expect(hasExactText(renderer, 'Requests 0/20')).toBe(true);
    expect(hasExactText(renderer, 'Boost 0/300')).toBe(true);
    expect(hasExactText(renderer, '1 matching pass')).toBe(true);

    await act(async () => {
      triggerPress(renderer.root.findByProps({ accessibilityLabel: 'Manage pass PASS-0001 for Attendee 1' }));
      await Promise.resolve();
    });
    expect(hasExactText(renderer, 'Pass details')).toBe(true);
  });

  it('filters registry passes by search, tier, and status, and refreshes the list', async () => {
    loadPassRegistry([
      makePass(1),
      { ...makePass(2), pass_type: 'business', status: 'suspended' },
    ]);
    const renderer = await renderPanel();
    expect(hasExactText(renderer, '2 matching passes')).toBe(true);

    await act(async () => {
      triggerPress(renderer.root.findByProps({ children: 'Cards' }).parent);
    });

    const search = renderer.root.findByProps({
      accessibilityLabel: 'Search passes by number, owner, email or tier',
    });
    await act(async () => {
      search.props.onChangeText('PASS-0002');
    });
    expect(hasExactText(renderer, '1 matching pass')).toBe(true);
    await act(async () => {
      triggerPress(renderer.root.findByProps({ accessibilityLabel: 'Clear search' }));
    });
    expect(hasExactText(renderer, '2 matching passes')).toBe(true);

    expect(renderer.root.findAllByProps({ accessibilityLabel: 'Pass registry filters' })).toHaveLength(0);
    await act(async () => {
      triggerPress(renderer.root.findByProps({ accessibilityLabel: 'Show pass filters' }));
    });
    expect(renderer.root.findByProps({ accessibilityLabel: 'Pass registry filters' })).toBeTruthy();

    await act(async () => {
      triggerPress(renderer.root.findByProps({ children: 'Business' }).parent);
    });
    expect(hasExactText(renderer, '1 matching pass')).toBe(true);
    expect(renderer.root.findByProps({ accessibilityLabel: 'Manage pass PASS-0002 for Attendee 2' })).toBeTruthy();

    await act(async () => {
      triggerPress(renderer.root.findByProps({ children: 'Suspended' }).parent);
    });
    expect(hasExactText(renderer, '1 matching pass')).toBe(true);

    await act(async () => {
      triggerPress(renderer.root.findByProps({ accessibilityLabel: 'Hide pass filters' }));
    });
    expect(renderer.root.findAllByProps({ accessibilityLabel: 'Pass registry filters' })).toHaveLength(0);

    await act(async () => {
      triggerPress(renderer.root.findByProps({ accessibilityLabel: 'Refresh pass registry' }));
      await Promise.resolve();
    });
    await flush();
    expect(mockGet.mock.calls.filter(([path]) => String(path).startsWith('/admin/passes?')).length).toBeGreaterThan(1);

    await act(async () => {
      triggerPress(renderer.root.findByProps({ accessibilityLabel: 'Create a new pass' }));
    });
    expect(hasExactText(renderer, 'Create New Pass')).toBe(true);
  });

  it('returns the table to page one when a column filter narrows the results', async () => {
    loadPassRegistry(Array.from({ length: 25 }, (_, index) => makePass(index + 1)));
    const renderer = await renderPanel();

    await act(async () => {
      triggerPress(renderer.root.findByProps({ children: 'Table' }).parent);
      await Promise.resolve();
    });
    await flush();
    expect(hasExactText(renderer, 'Page 1 of 2')).toBe(true);

    await act(async () => {
      triggerPress(renderer.root.findByProps({ accessibilityLabel: 'Next pass page' }));
    });
    expect(hasExactText(renderer, 'Page 2 of 2')).toBe(true);
    expect(hasExactText(renderer, 'PASS-0021')).toBe(true);
    expect(renderer.root.findAllByProps({ children: 'PASS-0001' })).toHaveLength(0);

    await act(async () => {
      triggerPress(renderer.root.findByProps({ accessibilityLabel: 'Previous pass page' }));
    });
    expect(hasExactText(renderer, 'Page 1 of 2')).toBe(true);
    await act(async () => {
      triggerPress(renderer.root.findByProps({ accessibilityLabel: 'Next pass page' }));
    });
    expect(hasExactText(renderer, 'Page 2 of 2')).toBe(true);

    await act(async () => {
      triggerPress(renderer.root.findByProps({ accessibilityLabel: 'Show column filters' }));
    });
    const passFilter = renderer.root.findByProps({ placeholder: 'Filter pass' });
    await act(async () => {
      passFilter.props.onChangeText('PASS-0001');
    });
    await flush();

    expect(hasExactText(renderer, '1 matching pass')).toBe(true);
    expect(renderer.root.findByProps({ children: 'PASS-0001' })).toBeTruthy();
    expect(renderer.root.findAllByProps({ accessibilityLabel: 'Next pass page' })).toHaveLength(0);
    await act(async () => {
      triggerPress(renderer.root.findByProps({ children: 'Owner' }).parent);
    });
    await act(async () => {
      triggerPress(renderer.root.findByProps({ children: 'PASS-0001' }).parent.parent);
    });
    expect(hasExactText(renderer, 'Pass details')).toBe(true);
  });

  it('lists campaign metadata without a raw code value', async () => {
    const renderer = await renderPanel();
    await openPassCodes(renderer);

    expect(mockGet).toHaveBeenCalledWith('/admin/pass-codes?eventId=chile2026', { skipEventSegment: true });
    expect(renderer.root.findByProps({ children: 'Chile public promotion' })).toBeTruthy();
  });

  it('shows the active Chile test redemption code to authorized administrators', async () => {
    const renderer = await renderPanel();
    await openPassCodes(renderer);

    expect(renderer.root.findByProps({ children: 'GENERALCHILE2026' })).toBeTruthy();
    expect(renderer.root.findByProps({ children: 'Reusable General test code' })).toBeTruthy();
  });

  it('creates an unlimited campaign and displays the generated raw code once', async () => {
    const renderer = await renderPanel();
    await openPassCodes(renderer);

    await act(async () => {
      triggerPress(renderer.root.findByProps({ children: 'Create Pass Code' }).parent);
      await Promise.resolve();
    });
    const labelInput = renderer.root.findByProps({ placeholder: 'e.g. Sponsor VIP giveaway' });
    act(() => labelInput.props.onChangeText('VIP partner invitation'));
    await act(async () => {
      triggerPress(renderer.root.findByProps({ children: 'Create code' }).parent);
      await Promise.resolve();
    });

    expect(mockPost).toHaveBeenCalledWith('/admin/pass-codes', expect.objectContaining({
      action: 'create',
      eventId: 'chile2026',
      label: 'VIP partner invitation',
      passType: 'general',
      maxClaims: null,
    }), { skipEventSegment: true });
    expect(mockAlert).toHaveBeenCalledWith(
      'Pass code created',
      expect.stringContaining('BSL2026VIP'),
    );
  });

  it('deactivates a listed campaign through the event-scoped API', async () => {
    const renderer = await renderPanel();
    await openPassCodes(renderer);

    await act(async () => {
      triggerPress(renderer.root.findByProps({ children: 'Deactivate' }).parent);
      await Promise.resolve();
    });

    expect(mockPost).toHaveBeenCalledWith('/admin/pass-codes', {
      action: 'deactivate',
      eventId: 'chile2026',
      codeId: '8f60f5d2-5948-4df1-9670-2f9177cf2fe4',
    }, { skipEventSegment: true });
  });

  it('lets an event manager assign, activate, and review speaker account access', async () => {
    const managedSpeakers = [
      {
        id: 'edward-calderon',
        name: 'Edward Calderón',
        title: 'Founder & CEO',
        company: 'Hashpass',
        imageUrl: null,
        userId: null,
        isActive: false,
        isAcceptingMeetings: true,
        claim: null,
      },
      {
        id: 'rodrigo-sainz',
        name: 'Rodrigo Sainz',
        title: 'CEO',
        company: 'BSL',
        imageUrl: null,
        userId: 'speaker-user',
        isActive: false,
        isAcceptingMeetings: true,
        claim: {
          email_normalized: 'r@blockchainsummit.la',
          status: 'claimed',
          claim_error: null,
        },
      },
      {
        id: 'active-speaker',
        name: 'Active Speaker',
        title: 'Director',
        company: 'Hashpass',
        imageUrl: null,
        userId: 'active-speaker-user',
        isActive: true,
        isAcceptingMeetings: true,
        claim: {
          email_normalized: 'active@example.com',
          status: 'claimed',
          claim_error: null,
        },
      },
    ];
    mockGet.mockImplementation((path: string) => {
      if (path.startsWith('/admin/speaker-roles')) {
        return Promise.resolve({ success: true, data: { data: managedSpeakers } });
      }
      return Promise.resolve({ success: true, data: { data: [] } });
    });
    const renderer = await renderPanel();

    await act(async () => {
      triggerPress(renderer.root.findByProps({ children: 'Speakers' }).parent);
      await Promise.resolve();
    });
    await flush();

    expect(mockGet).toHaveBeenCalledWith('/admin/speaker-roles?eventId=chile2026', { skipEventSegment: true });
    expect(renderer.root.findByProps({ children: 'UNASSIGNED' })).toBeTruthy();
    expect(renderer.root.findByProps({ children: 'INACTIVE' })).toBeTruthy();
    expect(renderer.root.findByProps({ children: 'ACTIVE' })).toBeTruthy();

    const speakerNameOrder = renderer.root
      .findAll((node: any) => ['Active Speaker', 'Edward Calderón', 'Rodrigo Sainz'].includes(node.props.children))
      .map((node: any) => node.props.children);
    expect(speakerNameOrder).toEqual(['Active Speaker', 'Rodrigo Sainz', 'Edward Calderón']);

    const speakerSearch = renderer.root.findByProps({ placeholder: 'Search speakers, organization, or account...' });
    act(() => speakerSearch.props.onChangeText('rodrigo'));
    await flush();
    expect(renderer.root.findByProps({ children: 'Rodrigo Sainz' })).toBeTruthy();
    expect(renderer.root.findAllByProps({ children: 'Edward Calderón' })).toHaveLength(0);
    act(() => speakerSearch.props.onChangeText(''));
    await flush();

    await act(async () => {
      triggerPress(renderer.root.findByProps({ children: 'Assign account' }).parent);
      await Promise.resolve();
    });
    const emailInput = renderer.root.findByProps({ placeholder: 'speaker@example.com' });
    act(() => emailInput.props.onChangeText('edward@hashpass.app'));
    await act(async () => {
      triggerPress(renderer.root.findByProps({ children: 'Assign' }).parent);
      await Promise.resolve();
    });
    expect(mockPost).toHaveBeenCalledWith('/admin/speaker-roles', expect.objectContaining({
      action: 'grant',
      eventId: 'chile2026',
      speakerId: 'edward-calderon',
      targetEmail: 'edward@hashpass.app',
    }), { skipEventSegment: true });

    await act(async () => {
      triggerPress(renderer.root.findByProps({ children: 'Activate' }).parent);
      await Promise.resolve();
    });
    expect(mockPost).toHaveBeenCalledWith('/admin/speaker-roles', expect.objectContaining({
      action: 'activate',
      speakerId: 'rodrigo-sainz',
    }), { skipEventSegment: true });

    await act(async () => {
      triggerPress(renderer.root.findAllByProps({ children: 'Remove access' })[1].parent);
      await Promise.resolve();
    });
    expect(mockAlert).toHaveBeenCalledWith(
      'Remove speaker access?',
      expect.stringContaining('Rodrigo Sainz'),
      expect.any(Array),
    );
  });

  it('lists pending speaker claims and sends the admin review decision', async () => {
    const managedSpeakers = [{
      id: 'edward-calderon',
      name: 'Edward Calderón',
      title: 'Founder & CEO',
      company: 'Hashpass',
      imageUrl: null,
      userId: null,
      isActive: true,
      isAcceptingMeetings: true,
      claim: null,
    }];
    const pendingClaim = {
      claim_id: '11111111-1111-4111-8111-111111111111',
      speaker_id: 'edward-calderon',
      event_id: 'chile2026',
      speaker_name: 'Edward Calderón',
      speaker_title: 'Founder & CEO',
      speaker_company: 'Hashpass',
      requester_user_id: 'requester-user',
      requester_email: 'edward@example.com',
      status: 'pending',
      request_note: 'I am the speaker for this event.',
      created_at: '2026-10-07T12:00:00.000Z',
      review_note: null,
    };
    mockGet.mockImplementation((path: string) => {
      if (path.startsWith('/admin/speaker-roles')) {
        return Promise.resolve({ success: true, data: { data: managedSpeakers } });
      }
      if (path.startsWith('/admin/speaker-claims')) {
        return Promise.resolve({ success: true, data: { data: [pendingClaim] } });
      }
      return Promise.resolve({ success: true, data: { data: [] } });
    });

    const renderer = await renderPanel();
    await act(async () => {
      triggerPress(renderer.root.findByProps({ children: 'Speakers' }).parent);
      await Promise.resolve();
    });
    await flush();

    expect(mockGet).toHaveBeenCalledWith('/admin/speaker-claims?eventId=chile2026', { skipEventSegment: true });
    expect(renderer.root.findByProps({ children: 'Pending profile claims' })).toBeTruthy();
    expect(renderer.root.findByProps({ children: 'edward@example.com' })).toBeTruthy();
    expect(renderer.root.findByProps({ children: 'I am the speaker for this event.' })).toBeTruthy();

    await act(async () => {
      triggerPress(renderer.root.findByProps({ children: 'Approve & link' }).parent);
    });
    const approveAlert = mockAlert.mock.calls.at(-1);
    expect(approveAlert?.[0]).toBe('Approve profile claim?');
    const approveAction = (approveAlert?.[2] as Array<{ text: string; onPress?: () => void }>)
      .find((button) => button.text === 'Approve');
    await act(async () => {
      approveAction?.onPress?.();
      await Promise.resolve();
    });
    expect(mockPost).toHaveBeenCalledWith('/admin/speaker-claims', {
      eventId: 'chile2026',
      claimId: pendingClaim.claim_id,
      action: 'approve',
      reviewNote: undefined,
    }, { skipEventSegment: true });

    await act(async () => {
      triggerPress(renderer.root.findByProps({ children: 'Reject' }).parent);
    });
    expect(mockAlert.mock.calls.at(-1)?.[0]).toBe('Add a note');
    const noteInput = renderer.root.findByProps({ placeholder: 'Review note (required to reject)' });
    await act(async () => {
      noteInput.props.onChangeText('The roster lists a different email.');
    });
    await act(async () => {
      triggerPress(renderer.root.findByProps({ children: 'Reject' }).parent);
    });
    const rejectAlert = mockAlert.mock.calls.at(-1);
    expect(rejectAlert?.[0]).toBe('Reject profile claim?');
    const rejectAction = (rejectAlert?.[2] as Array<{ text: string; onPress?: () => void }>)
      .find((button) => button.text === 'Reject');
    await act(async () => {
      rejectAction?.onPress?.();
      await Promise.resolve();
    });
    expect(mockPost).toHaveBeenCalledWith('/admin/speaker-claims', {
      eventId: 'chile2026',
      claimId: pendingClaim.claim_id,
      action: 'reject',
      reviewNote: 'The roster lists a different email.',
    }, { skipEventSegment: true });
  });
  it('opens the cross-event review queue from its notification deep link', async () => {
    const codeOnlyClaim = {
      id: 'claim-1',
      event_id: 'colombia2026',
      issuer: 'blockchain_summit_latam',
      claimant_user_id: 'user-1',
      claimant_email: 'holder@example.com',
      ticket_code_last4: '9XQ2',
      source_qr_payload: { format: 'manual_ticket_code' },
      requested_pass_type: 'business',
      status: 'pending',
      reviewer_note: null,
      submitted_at: '2026-10-20T00:00:00.000Z',
    };
    const qrClaim = {
      ...codeOnlyClaim,
      id: 'claim-2',
      claimant_email: null,
      source_qr_payload: { format: 'external_ticket_qr', raw: 'x' },
    };
    const rejected = { ...codeOnlyClaim, id: 'claim-3', status: 'rejected' };
    mockGet.mockImplementation(async (path: string) => path.startsWith('/admin/pass-ticket-claims')
      ? { success: true, data: { data: [codeOnlyClaim, qrClaim, rejected] } }
      : { success: true, data: { data: [] } });
    mockAdminRouteParams = { tab: 'ticket-claims', eventId: 'colombia2026' };
    const renderer = await renderPanel();

    expect(mockGet).toHaveBeenCalledWith('/admin/pass-ticket-claims?status=open', { skipEventSegment: true });
    expect(renderer.root.findAllByProps({ children: 'BSL On Tour · Blockchain Summit Latam Colombia 2026' }).length).toBeGreaterThan(0);
    expect(renderer.root.findAllByProps({ children: 'Claims' }).length).toBeGreaterThan(0);
    expect(renderer.root.findAllByProps({ children: 2 }).length).toBeGreaterThan(0);
    expect(renderer.root.findAllByProps({ children: 'Typed code only (no QR)' }).length).toBeGreaterThan(0);
    expect(renderer.root.findAllByProps({ children: 'Original QR attached' }).length).toBeGreaterThan(0);
    expect(renderer.root.findAllByProps({ children: 'Approve' }).length).toBeGreaterThan(0);
    expect(renderer.root.findAllByProps({ children: 'holder@example.com' }).length).toBeGreaterThan(0);
    // One note input per open claim (claim-1 and claim-2); the rejected
    // claim-3 must not render a review card.
    expect(renderer.root.findAllByProps({ placeholder: 'Review note (required to reject)' })).toHaveLength(2);

    await act(async () => {
      triggerPress(renderer.root.findAllByProps({ children: 'Reject' })[0].parent);
    });
    expect(renderer.root.findAllByProps({
      children: 'Add a review note before rejecting this claim.',
    }).length).toBeGreaterThan(0);
    expect(mockAlert).not.toHaveBeenCalled();

    mockPost.mockResolvedValueOnce({
      success: true,
      data: { data: { id: 'claim-1', status: 'converted', pass_id: 'business-pass-000001' } },
    });
    await act(async () => {
      triggerPress(renderer.root.findAllByProps({ children: 'Approve' })[0].parent);
      await Promise.resolve();
      await Promise.resolve();
    });
    expect(mockPost).toHaveBeenCalledWith('/admin/pass-ticket-claims', {
      claimId: 'claim-1',
      eventId: 'colombia2026',
      action: 'approve',
      passType: 'business',
      note: undefined,
    }, { skipEventSegment: true });
    expect(renderer.root.findAllByProps({
      children: 'Claim approved. The BUSINESS pass is assigned to holder@example.com (ID ending 000001).',
    }).length).toBeGreaterThan(0);
  });

  it('limits an event admin claim queue to their assigned event', async () => {
    mockAdminAccess = {
      globalRole: null,
      eventRoles: [{ eventId: 'colombia2026', role: 'event_admin', expiresAt: null }],
    };
    mockAdminRouteParams = { tab: 'ticket-claims', eventId: 'colombia2026' };
    mockGet.mockResolvedValue({ success: true, data: { data: [] } });
    const renderer = await renderPanel();

    expect(mockGet).toHaveBeenCalledWith(
      '/admin/pass-ticket-claims?status=open&eventId=colombia2026',
      { skipEventSegment: true },
    );
    expect(renderer.root.findAllByProps({ children: 'Original ticket claims' })).toHaveLength(1);
    expect(renderer.root.findAllByProps({ children: 'Claims' }).length).toBeGreaterThan(0);
  });

  it('opens Colombia claim notifications for an event admin granted at the BSL hub', async () => {
    mockAdminAccess = {
      globalRole: null,
      eventRoles: [{ eventId: 'bsl', role: 'event_admin' }],
    };
    mockAdminRouteParams = { tab: 'ticket-claims', eventId: 'colombia2026' };
    mockGet.mockResolvedValue({ success: true, data: { data: [] } });

    const renderer = await renderPanel();

    expect(mockGet).toHaveBeenCalledWith(
      '/admin/pass-ticket-claims?status=open&eventId=colombia2026',
      { skipEventSegment: true },
    );
    expect(renderer.root.findAllByProps({ children: 'Claims' }).length).toBeGreaterThan(0);
  });

  it('uses the searchable event selector for event-admin event selection', async () => {
    jest.useFakeTimers().setSystemTime(new Date('2026-10-26T12:00:00.000Z'));
    mockAdminAccess = {
      globalRole: null,
      eventRoles: [
        { eventId: 'colombia2026', role: 'event_admin' },
        { eventId: 'chile2026', role: 'event_admin' },
      ],
    };
    mockGet.mockResolvedValue({ success: true, data: { data: [] } });

    const renderer = await renderPanel();

    const selector = renderer.root.findByProps({
      accessibilityLabel: 'Select event for administration. Current event: BSL On Tour · Blockchain Summit Latam Chile 2026',
    });
    await act(async () => {
      triggerPress(selector);
      await Promise.resolve();
    });
    const colombiaOption = renderer.root.findAll((node: any) =>
      typeof node.props.accessibilityLabel === 'string' &&
      node.props.accessibilityLabel.startsWith('BSL On Tour · Blockchain Summit Latam Colombia 2026'),
    )[0];
    expect(colombiaOption).toBeDefined();
    await act(async () => {
      triggerPress(colombiaOption);
      await Promise.resolve();
    });
    expect(renderer.root.findAllByProps({
      accessibilityLabel: 'Select event for administration. Current event: BSL On Tour · Blockchain Summit Latam Colombia 2026',
    }).length).toBeGreaterThan(0);
  });

  it('uses the searchable event selector for global-admin event selection', async () => {
    jest.useFakeTimers().setSystemTime(new Date('2026-10-26T12:00:00.000Z'));
    mockGet.mockResolvedValue({ success: true, data: { data: [] } });

    const renderer = await renderPanel();

    const selector = renderer.root.findByProps({
      accessibilityLabel: 'Select event for administration. Current event: BSL On Tour · Blockchain Summit Latam Chile 2026',
    });
    await act(async () => {
      triggerPress(selector);
      await Promise.resolve();
    });
    const colombiaOption = renderer.root.findAll((node: any) =>
      typeof node.props.accessibilityLabel === 'string' &&
      node.props.accessibilityLabel.startsWith('BSL On Tour · Blockchain Summit Latam Colombia 2026'),
    )[0];
    expect(colombiaOption).toBeDefined();
    await act(async () => {
      triggerPress(colombiaOption);
      await Promise.resolve();
    });
    expect(renderer.root.findAllByProps({
      accessibilityLabel: 'Select event for administration. Current event: BSL On Tour · Blockchain Summit Latam Colombia 2026',
    }).length).toBeGreaterThan(0);
  });

  it('rejects a ticket claim with a note and shows an empty queue message', async () => {
    mockGet.mockImplementation(async (path: string) => path.startsWith('/admin/pass-ticket-claims')
      ? { success: true, data: { data: [{
        id: 'claim-9', event_id: 'chile2026', issuer: 'x', claimant_user_id: 'u',
        ticket_code_last4: '1234', source_qr_payload: null, requested_pass_type: 'general',
        status: 'pending', reviewer_note: null, submitted_at: '2026-10-20T00:00:00.000Z',
      }] } }
      : { success: true, data: { data: [] } });
    const renderer = await renderPanel();
    await act(async () => {
      triggerPress(renderer.root.findByProps({ children: 'Claims' }).parent);
      await Promise.resolve();
    });
    await flush();
    await act(async () => {
      renderer.root.findByProps({ placeholder: 'Review note (required to reject)' }).props.onChangeText('Code not in issuer list');
    });
    await act(async () => {
      triggerPress(renderer.root.findAllByProps({ children: 'Reject' })[0].parent);
    });
    mockPost.mockResolvedValueOnce({ success: false, error: 'boom' });
    await act(async () => {
      triggerPress(renderer.root.findAllByProps({ children: 'Reject' })[0].parent);
      await Promise.resolve();
    });
    expect(mockPost).toHaveBeenCalledWith('/admin/pass-ticket-claims', {
      claimId: 'claim-9', eventId: 'chile2026', action: 'reject', passType: undefined, note: 'Code not in issuer list',
    }, { skipEventSegment: true });
    expect(renderer.root.findAllByProps({ children: 'Claim not updated: boom' }).length).toBeGreaterThan(0);

    mockGet.mockResolvedValue({ success: true, data: { data: [] } });
    await act(async () => {
      triggerPress(renderer.root.findByProps({ children: 'Refresh' }).parent);
      await Promise.resolve();
    });
    await flush();
    expect(renderer.root.findByProps({ children: 'No ticket claims awaiting review' })).toBeTruthy();
  });
});
