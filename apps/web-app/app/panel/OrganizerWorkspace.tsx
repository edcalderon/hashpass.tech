'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Activity,
  BarChart3,
  CalendarDays,
  Check,
  CircleDollarSign,
  Code2,
  Image,
  Mail,
  MapPin,
  Megaphone,
  Menu,
  MessageCircle,
  MessageSquare,
  Plus,
  Search,
  Settings,
  ShoppingCart,
  Tag,
  Ticket,
  Users,
  Wallet,
  Wine,
  X,
} from 'lucide-react';
import type { OrganizerEventDraft, OrganizerEventRecord, OrganizerLoadState, OrganizerNavGroup, OrganizerSectionId, OrganizerWorkspaceProps } from '../../lib/types/OrganizerWorkspace.types';
import { useTranslation } from '@hashpass/i18n';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { ActionButton, Badge, FormField, SearchField, Surface } from '@hashpass/ui/primitives';
import { uiPalette, uiTokens } from '@hashpass/ui/tokens';
import { supabaseClient } from '../../lib/supabase-client';
import { useTheme } from '../components/ThemeProvider';
import { useToast } from '../components/Toast';

const EVENT_FIELDS = 'id, name, slug, status, starts_at, ends_at, timezone, venue_name, city, country, description, created_at';

const EMPTY_DRAFT: OrganizerEventDraft = {
  name: '',
  slug: '',
  startsLocal: '',
  endsLocal: '',
  timezone: 'UTC',
  venueName: '',
  city: '',
  country: '',
  description: '',
};

const styles = StyleSheet.create({
  sidebarHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: uiTokens.space.md,
    marginBottom: uiTokens.space.xl,
  },
  identityMark: {
    width: 40,
    height: 40,
    borderRadius: uiTokens.radius.media,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sidebarSearch: { marginBottom: uiTokens.space.xl },
  navHeading: {
    fontSize: uiTokens.type.caption,
    fontWeight: '700',
    letterSpacing: 0.7,
    textTransform: 'uppercase',
    marginTop: uiTokens.space.lg,
    marginBottom: uiTokens.space.xs,
    paddingHorizontal: uiTokens.space.sm,
  },
  navItem: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    gap: uiTokens.space.md,
    borderRadius: uiTokens.radius.input,
    paddingHorizontal: uiTokens.space.sm,
    paddingVertical: uiTokens.space.xs,
  },
  nestedNavItem: { marginLeft: uiTokens.space.xl },
  mainHeader: {
    minHeight: 68,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: uiTokens.space.md,
    paddingHorizontal: uiTokens.space.xl,
    borderBottomWidth: 1,
  },
  content: {
    width: '100%',
    maxWidth: 1160,
    alignSelf: 'center',
    padding: uiTokens.space.xl,
    paddingBottom: uiTokens.space.hero,
  },
  headingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: uiTokens.space.lg,
    marginBottom: uiTokens.space.xl,
  },
  metricsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: uiTokens.space.md,
    marginBottom: uiTokens.space.xl,
  },
  metricCard: { flexGrow: 1, flexBasis: 180 },
  formGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: uiTokens.space.md,
    marginTop: uiTokens.space.lg,
  },
  field: { flexGrow: 1, flexBasis: 240, marginBottom: uiTokens.space.sm },
  formActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    flexWrap: 'wrap',
    gap: uiTokens.space.sm,
    marginTop: uiTokens.space.lg,
  },
  eventCardHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: uiTokens.space.md,
  },
  eventMeta: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: uiTokens.space.md,
    marginTop: uiTokens.space.sm,
  },
});

function slugFromName(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80)
    .replace(/-+$/g, '');
}

function browserTimezone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
  } catch {
    return 'UTC';
  }
}

function formatEventDate(value: string | null, timezone: string): string | null {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  try {
    return new Intl.DateTimeFormat(undefined, {
      dateStyle: 'medium',
      timeStyle: 'short',
      timeZone: timezone || 'UTC',
    }).format(date);
  } catch {
    return date.toLocaleString();
  }
}

function toLocalDateTimeInput(value: string | null, timezone: string): string {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  try {
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: timezone || 'UTC',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
    }).formatToParts(date);
    const part = (type: Intl.DateTimeFormatPartTypes) => parts.find((item) => item.type === type)?.value || '';
    return `${part('year')}-${part('month')}-${part('day')}T${part('hour')}:${part('minute')}`;
  } catch {
    return '';
  }
}

export function OrganizerWorkspace({ user }: OrganizerWorkspaceProps) {
  const { t } = useTranslation('panel');
  const { resolvedTheme } = useTheme();
  const toast = useToast();
  const mode = resolvedTheme;
  const palette = uiPalette(mode);
  const [events, setEvents] = useState<OrganizerEventRecord[]>([]);
  const [loadState, setLoadState] = useState<OrganizerLoadState>('loading');
  const [activeSection, setActiveSection] = useState<OrganizerSectionId>('home');
  const [sectionSearch, setSectionSearch] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [compact, setCompact] = useState(false);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [draft, setDraft] = useState<OrganizerEventDraft>(EMPTY_DRAFT);
  const [slugEdited, setSlugEdited] = useState(false);
  const [editingEventId, setEditingEventId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [savedFeedback, setSavedFeedback] = useState<string | null>(null);

  const navGroups: OrganizerNavGroup[] = [
    {
      heading: null,
      items: [
        { id: 'home', label: t('navHome'), icon: Activity },
        { id: 'events', label: t('navEvents'), icon: CalendarDays },
        { id: 'statistics', label: t('navStatistics'), icon: BarChart3 },
      ],
    },
    {
      heading: t('groupSales'),
      items: [
        { id: 'attendees', label: t('navAttendees'), icon: Users },
        { id: 'tickets', label: t('navTickets'), icon: Ticket },
        { id: 'promoters', label: t('navPromoters'), icon: Users },
        { id: 'coupons', label: t('navCoupons'), icon: Tag },
        { id: 'orders', label: t('navOrders'), icon: CircleDollarSign },
        { id: 'billing', label: t('navBilling'), icon: Wallet },
      ],
    },
    {
      heading: t('groupOperations'),
      items: [
        { id: 'budget', label: t('navBudget'), icon: CircleDollarSign },
        { id: 'bar', label: t('navBar'), icon: Wine },
        { id: 'shop', label: t('navShop'), icon: ShoppingCart },
        { id: 'support', label: t('navSupport'), icon: MessageSquare },
      ],
    },
    {
      heading: t('groupGrowth'),
      items: [
        { id: 'marketing', label: t('navMarketing'), icon: Megaphone },
        { id: 'email', label: t('navEmail'), icon: Mail, nested: true },
        { id: 'whatsapp', label: t('navWhatsApp'), icon: MessageCircle, nested: true },
        { id: 'media', label: t('navMedia'), icon: Image },
      ],
    },
    {
      heading: t('groupSystem'),
      items: [
        { id: 'api', label: t('navApi'), icon: Code2 },
        { id: 'settings', label: t('navSettings'), icon: Settings },
      ],
    },
  ];

  const loadEvents = useCallback(async () => {
    setLoadState('loading');
    try {
      const { data: roleRows, error: roleError } = await supabaseClient()
        .from('event_roles')
        .select('event_id')
        .eq('user_id', user.id)
        .eq('role', 'event_admin');
      if (roleError) throw roleError;

      const eventIds = [...new Set((roleRows || []).map((row: { event_id: string }) => row.event_id))];
      if (eventIds.length === 0) {
        setEvents([]);
        setLoadState('ready');
        return;
      }

      const { data, error } = await supabaseClient()
        .from('events')
        .select(EVENT_FIELDS)
        .in('id', eventIds)
        .order('created_at', { ascending: false });
      if (error) throw error;
      setEvents((data || []) as unknown as OrganizerEventRecord[]);
      setLoadState('ready');
    } catch {
      setLoadState('error');
    }
  }, [user.id]);

  useEffect(() => {
    void loadEvents();
  }, [loadEvents]);

  useEffect(() => {
    const query = window.matchMedia('(max-width: 860px)');
    const update = () => setCompact(query.matches);
    update();
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    const url = new URL(window.location.href);
    if (url.searchParams.get('createEvent') !== '1') return;
    setActiveSection('events');
    setDraft({ ...EMPTY_DRAFT, timezone: browserTimezone() });
    setShowCreateForm(true);
    url.searchParams.delete('createEvent');
    window.history.replaceState({}, '', `${url.pathname}${url.search}${url.hash}`);
  }, []);

  const matchingGroups = navGroups
    .map((group) => ({
      ...group,
      items: group.items.filter((item) => item.label.toLocaleLowerCase().includes(sectionSearch.trim().toLocaleLowerCase())),
    }))
    .filter((group) => group.items.length > 0);
  const activeItem = navGroups.flatMap((group) => group.items).find((item) => item.id === activeSection);
  const publishedCount = events.filter((event) => event.status === 'published').length;
  const draftCount = events.filter((event) => event.status === 'draft').length;
  const accountName = typeof user.user_metadata?.full_name === 'string'
    ? user.user_metadata.full_name
    : typeof user.user_metadata?.name === 'string'
      ? user.user_metadata.name
      : user.email || t('organizerRole');
  const firstInitial = (accountName.trim().charAt(0) || 'A').toUpperCase();
  const pageTitle = activeSection === 'home' ? t('workspaceTitle') : activeItem?.label || t('workspaceTitle');
  const pageDescription = activeSection === 'home' ? t('workspaceSubtitle') : activeSection === 'events' ? t('eventsSubtitle') : t('modulePendingBody');

  function beginCreateEvent() {
    setDraft({ ...EMPTY_DRAFT, timezone: browserTimezone() });
    setEditingEventId(null);
    setSlugEdited(false);
    setFormError(null);
    setSavedFeedback(null);
    setActiveSection('events');
    setShowCreateForm(true);
    setMobileMenuOpen(false);
  }

  function beginEditEvent(event: OrganizerEventRecord) {
    setDraft({
      name: event.name,
      slug: event.slug,
      startsLocal: toLocalDateTimeInput(event.starts_at, event.timezone),
      endsLocal: toLocalDateTimeInput(event.ends_at || null, event.timezone),
      timezone: event.timezone || 'UTC',
      venueName: event.venue_name || '',
      city: event.city || '',
      country: event.country || '',
      description: event.description || '',
    });
    setEditingEventId(event.id);
    setSlugEdited(true);
    setFormError(null);
    setSavedFeedback(null);
    setActiveSection('events');
    setShowCreateForm(true);
    setMobileMenuOpen(false);
  }

  function changeName(value: string) {
    setDraft((current) => ({
      ...current,
      name: value,
      ...(!slugEdited ? { slug: slugFromName(value) } : {}),
    }));
    setFormError(null);
    setSavedFeedback(null);
  }

  async function saveDraft(publishAfterSave = false) {
    const name = draft.name.trim();
    const slug = draft.slug.trim().toLowerCase();
    if (name.length < 3 || name.length > 160) {
      setFormError(t('requiredEventName'));
      return;
    }
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || slug.length > 80) {
      setFormError(t('invalidEvent'));
      return;
    }
    if (draft.endsLocal && (!draft.startsLocal || draft.endsLocal < draft.startsLocal)) {
      setFormError(t('invalidEvent'));
      return;
    }

    setSaving(true);
    setFormError(null);
    setSavedFeedback(null);
    try {
      const params = {
        p_name: name,
        p_slug: slug,
        p_timezone: draft.timezone.trim() || 'UTC',
        p_starts_local: draft.startsLocal || null,
        p_ends_local: draft.endsLocal || null,
        p_venue_name: draft.venueName.trim() || null,
        p_city: draft.city.trim() || null,
        p_country: draft.country.trim() || null,
        p_description: draft.description.trim() || null,
      };
      const { data, error } = editingEventId
        ? await supabaseClient().rpc('update_self_service_event_draft', { p_event_id: editingEventId, ...params })
        : await supabaseClient().rpc('create_self_service_event', params);

      if (error) {
        setFormError(error.code === '23505' ? t('slugTaken') : error.code === '22023' ? t('invalidEvent') : t('saveError'));
        return;
      }

      const created = data as unknown as OrganizerEventRecord;
      if (!created?.id) {
        setFormError(t('saveError'));
        return;
      }

      setEditingEventId(created.id);
      setEvents((current) => [created, ...current.filter((event) => event.id !== created.id)]);
      let finalEvent = created;
      if (publishAfterSave) {
        const { data: publishedData, error: publishError } = await supabaseClient().rpc('publish_self_service_event', { p_event_id: created.id });
        if (publishError) {
          setFormError(publishError.code === '22023' ? t('publishNeedsDetails') : t('publishError'));
          return;
        }
        finalEvent = publishedData as unknown as OrganizerEventRecord;
        setEvents((current) => [finalEvent, ...current.filter((event) => event.id !== finalEvent.id)]);
      }

      setDraft({ ...EMPTY_DRAFT, timezone: browserTimezone() });
      setEditingEventId(null);
      setSlugEdited(false);
      setShowCreateForm(false);
      const feedback = publishAfterSave ? t('publishedEvent') : t('savedDraft');
      setSavedFeedback(feedback);
      toast.success(feedback);
    } catch {
      setFormError(t('saveError'));
    } finally {
      setSaving(false);
    }
  }

  async function signOut() {
    try {
      const { error } = await supabaseClient().auth.signOut();
      if (error) toast.error(t('signOutError'));
    } catch {
      toast.error(t('signOutError'));
    }
  }

  function renderEventList(limit?: number) {
    const visibleEvents = typeof limit === 'number' ? events.slice(0, limit) : events;
    if (loadState === 'loading') {
      return <View style={{ alignItems: 'center', paddingVertical: uiTokens.space.section }}><ActivityIndicator color={palette.accent} /></View>;
    }
    if (loadState === 'error') {
      return (
        <View style={{ alignItems: 'flex-start', gap: uiTokens.space.md, paddingVertical: uiTokens.space.lg }}>
          <Text style={{ color: palette.muted }}>{t('loadError')}</Text>
          <ActionButton mode={mode} label={t('retry')} variant="secondary" onPress={() => void loadEvents()} />
        </View>
      );
    }
    if (visibleEvents.length === 0) {
      return (
        <View style={{ alignItems: 'flex-start', gap: uiTokens.space.sm, paddingVertical: uiTokens.space.md }}>
          <Text style={{ color: palette.text, fontSize: uiTokens.type.title, fontWeight: '700' }}>{t('emptyEventsTitle')}</Text>
          <Text style={{ color: palette.muted, fontSize: uiTokens.type.body, lineHeight: 24, maxWidth: 580 }}>{t('emptyEventsBody')}</Text>
          <View style={{ marginTop: uiTokens.space.sm }}>
            <ActionButton mode={mode} label={t('createEvent')} leadingIcon={<Plus size={16} />} onPress={beginCreateEvent} />
          </View>
        </View>
      );
    }

    return (
      <View style={{ gap: uiTokens.space.md }}>
        {visibleEvents.map((event) => {
          const date = formatEventDate(event.starts_at, event.timezone);
          const location = [event.venue_name, event.city, event.country].filter(Boolean).join(' · ');
          const statusLabel = event.status === 'published'
            ? t('statusPublished')
            : event.status === 'archived'
              ? t('statusArchived')
              : t('statusDraft');
          return (
            <Surface key={event.id} mode={mode} style={{ width: '100%' }}>
              <View style={styles.eventCardHeader}>
                <View style={{ flex: 1, minWidth: 0, gap: uiTokens.space.xs }}>
                  <Text style={{ color: palette.text, fontSize: uiTokens.type.title, fontWeight: '700' }}>{event.name}</Text>
                  <Text style={{ color: palette.muted, fontSize: uiTokens.type.label }}>{event.slug}</Text>
                </View>
                <Badge mode={mode} tint={event.status === 'published' ? palette.success : palette.muted}>{statusLabel}</Badge>
              </View>
              <View style={styles.eventMeta}>
                {date && <Text style={{ color: palette.muted, fontSize: uiTokens.type.label }}>{date}</Text>}
                {location && <Text style={{ color: palette.muted, fontSize: uiTokens.type.label }}>{location}</Text>}
                {!date && !location && <Text style={{ color: palette.muted, fontSize: uiTokens.type.label }}>{t('draftDetailsPending')}</Text>}
              </View>
              {event.status === 'draft' && <Text style={{ color: palette.muted, fontSize: uiTokens.type.caption, marginTop: uiTokens.space.md }}>{t('draftNotPublic')}</Text>}
              {event.status === 'draft' && (
                <View style={{ alignSelf: 'flex-start', marginTop: uiTokens.space.md }}>
                  <ActionButton mode={mode} label={t('continueSetup')} variant="secondary" onPress={() => beginEditEvent(event)} />
                </View>
              )}
              {event.status === 'published' && (
                <Link href={`/events?event=${encodeURIComponent(event.slug)}`} style={{ color: palette.accent, fontSize: uiTokens.type.label, fontWeight: 600, marginTop: uiTokens.space.md }}>
                  {t('viewPublicEvent')}
                </Link>
              )}
            </Surface>
          );
        })}
      </View>
    );
  }

  return (
    <View style={{ flex: 1, minHeight: '100%', flexDirection: compact ? 'column' : 'row', backgroundColor: palette.canvas }}>
      <View
        style={{
          width: compact ? '100%' : 264,
          flexBasis: compact ? 'auto' : 264,
          flexShrink: 0,
          paddingHorizontal: uiTokens.space.md,
          paddingTop: uiTokens.space.lg,
          paddingBottom: uiTokens.space.md,
          backgroundColor: palette.surface,
          borderRightWidth: compact ? 0 : 1,
          borderBottomWidth: compact ? 1 : 0,
          borderColor: palette.border,
        }}
      >
        <View style={styles.sidebarHeader}>
          <View style={[styles.identityMark, { backgroundColor: palette.accentFill }]}>
            <Text style={{ color: palette.onAccent, fontSize: uiTokens.type.body, fontWeight: '800' }}>{firstInitial}</Text>
          </View>
          <View style={{ flex: 1, minWidth: 0 }}>
            <Text numberOfLines={1} style={{ color: palette.text, fontSize: uiTokens.type.label, fontWeight: '700' }}>{accountName}</Text>
            <Text style={{ color: palette.muted, fontSize: uiTokens.type.caption }}>{t('organizerRole')}</Text>
          </View>
          {compact && (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={mobileMenuOpen ? t('closeSections') : t('openSections')}
              onPress={() => setMobileMenuOpen((open) => !open)}
              style={({ pressed }) => ({ padding: uiTokens.space.sm, opacity: pressed ? 0.7 : 1 })}
            >
              {mobileMenuOpen ? <X size={20} color={palette.muted} /> : <Menu size={20} color={palette.muted} />}
            </Pressable>
          )}
        </View>

        {(!compact || mobileMenuOpen) && (
          <>
            <SearchField
              mode={mode}
              value={sectionSearch}
              onChangeText={setSectionSearch}
              leadingIcon={<Search size={16} color={palette.muted} />}
              clearIcon={<X size={16} color={palette.muted} />}
              onClear={() => setSectionSearch('')}
              accessibilityLabel={t('searchSections')}
              placeholder={t('searchSections')}
              containerStyle={styles.sidebarSearch}
            />
            <ScrollView style={{ flexGrow: 0, maxHeight: compact ? 320 : undefined }} showsVerticalScrollIndicator={false}>
              {matchingGroups.map((group) => (
                <View key={group.heading || 'primary'} style={{ marginBottom: uiTokens.space.xs }}>
                  {group.heading && <Text style={[styles.navHeading, { color: palette.muted }]}>{group.heading}</Text>}
                  {group.items.map((item) => {
                    const selected = item.id === activeSection;
                    const Icon = item.icon;
                    return (
                      <Pressable
                        key={item.id}
                        accessibilityRole="button"
                        accessibilityState={{ selected }}
                        onPress={() => {
                          setActiveSection(item.id);
                          setShowCreateForm(false);
                          setFormError(null);
                          setMobileMenuOpen(false);
                        }}
                        style={({ pressed }) => [
                          styles.navItem,
                          item.nested && styles.nestedNavItem,
                          { backgroundColor: selected ? palette.raised : 'transparent', opacity: pressed ? 0.72 : 1 },
                        ]}
                      >
                        <Icon size={18} color={selected ? palette.accent : palette.muted} strokeWidth={1.8} />
                        <Text style={{ color: palette.text, fontSize: uiTokens.type.label, fontWeight: selected ? '600' : '500' }}>{item.label}</Text>
                      </Pressable>
                    );
                  })}
                </View>
              ))}
            </ScrollView>
          </>
        )}
      </View>

      <View style={{ flex: 1, minWidth: 0 }}>
        <View style={[styles.mainHeader, { borderBottomColor: palette.border }]}>
          <Text style={{ color: palette.muted, fontSize: uiTokens.type.label }}>{t('workspaceEyebrow')}</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: uiTokens.space.lg }}>
            <Link href="/panel/qr" style={{ color: palette.accent, fontSize: uiTokens.type.label, fontWeight: 600 }}>
              {t('featureQr')}
            </Link>
            <Pressable accessibilityRole="button" onPress={() => void signOut()} style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}>
              <Text style={{ color: palette.muted, fontSize: uiTokens.type.label }}>{t('signOut')}</Text>
            </Pressable>
          </View>
        </View>

        <ScrollView contentContainerStyle={styles.content}>
          <View style={styles.headingRow}>
            <View style={{ flex: 1, minWidth: 240, gap: uiTokens.space.xs }}>
              <Text style={{ color: palette.text, fontSize: uiTokens.type.heading, fontWeight: '700', lineHeight: 40 }}>{pageTitle}</Text>
              <Text style={{ color: palette.muted, fontSize: uiTokens.type.body, lineHeight: 24, maxWidth: 700 }}>{pageDescription}</Text>
            </View>
            {(activeSection === 'home' || activeSection === 'events') && (
              <ActionButton mode={mode} label={t('createEvent')} leadingIcon={<Plus size={16} />} onPress={beginCreateEvent} />
            )}
          </View>

          {(activeSection === 'home' || activeSection === 'events') ? (
            <>
              <View style={styles.metricsRow}>
                <Surface mode={mode} style={styles.metricCard}>
                  <Text style={{ color: palette.muted, fontSize: uiTokens.type.label }}>{t('eventCountLabel')}</Text>
                  <Text style={{ color: palette.text, fontSize: uiTokens.type.heading, fontWeight: '700', marginTop: uiTokens.space.sm }}>{events.length}</Text>
                </Surface>
                <Surface mode={mode} style={styles.metricCard}>
                  <Text style={{ color: palette.muted, fontSize: uiTokens.type.label }}>{t('publishedCountLabel')}</Text>
                  <Text style={{ color: palette.text, fontSize: uiTokens.type.heading, fontWeight: '700', marginTop: uiTokens.space.sm }}>{publishedCount}</Text>
                </Surface>
                <Surface mode={mode} style={styles.metricCard}>
                  <Text style={{ color: palette.muted, fontSize: uiTokens.type.label }}>{t('draftCountLabel')}</Text>
                  <Text style={{ color: palette.text, fontSize: uiTokens.type.heading, fontWeight: '700', marginTop: uiTokens.space.sm }}>{draftCount}</Text>
                </Surface>
              </View>

              {showCreateForm && activeSection === 'events' && (
                <Surface mode={mode} style={{ width: '100%', marginBottom: uiTokens.space.xl }}>
                  <Text style={{ color: palette.text, fontSize: uiTokens.type.title, fontWeight: '700' }}>{editingEventId ? t('editEventTitle') : t('newEventTitle')}</Text>
                  <Text style={{ color: palette.muted, fontSize: uiTokens.type.label, lineHeight: 22, marginTop: uiTokens.space.xs }}>{editingEventId ? t('editEventSubtitle') : t('newEventSubtitle')}</Text>

                  <View style={styles.formGrid}>
                    <View style={styles.field}>
                      <FormField mode={mode} label={t('eventNameLabel')} value={draft.name} onChangeText={changeName} placeholder={t('eventNamePlaceholder')} maxLength={160} autoCapitalize="sentences" />
                    </View>
                    <View style={styles.field}>
                      <FormField
                        mode={mode}
                        label={t('eventSlugLabel')}
                        value={draft.slug}
                        onChangeText={(value) => { setSlugEdited(true); setDraft((current) => ({ ...current, slug: value })); setFormError(null); }}
                        placeholder={t('eventSlugPlaceholder')}
                        maxLength={80}
                        autoCapitalize="none"
                        autoCorrect={false}
                      />
                      <Text style={{ color: palette.muted, fontSize: uiTokens.type.caption, marginTop: uiTokens.space.xs }}>{t('eventSlugHint')}</Text>
                    </View>
                    <View style={styles.field}>
                      <FormField mode={mode} label={t('eventStartsLabel')} value={draft.startsLocal} onChangeText={(value) => setDraft((current) => ({ ...current, startsLocal: value }))} webInputType="datetime-local" webInputStep={60} />
                    </View>
                    <View style={styles.field}>
                      <FormField mode={mode} label={t('eventEndsLabel')} value={draft.endsLocal} onChangeText={(value) => setDraft((current) => ({ ...current, endsLocal: value }))} webInputType="datetime-local" webInputStep={60} />
                    </View>
                    <View style={styles.field}>
                      <FormField mode={mode} label={t('eventTimezoneLabel')} value={draft.timezone} onChangeText={(value) => setDraft((current) => ({ ...current, timezone: value }))} placeholder="America/Bogota" maxLength={80} autoCapitalize="none" />
                    </View>
                    <View style={styles.field}>
                      <FormField mode={mode} label={t('eventVenueLabel')} value={draft.venueName} onChangeText={(value) => setDraft((current) => ({ ...current, venueName: value }))} placeholder={t('eventVenuePlaceholder')} maxLength={200} />
                    </View>
                    <View style={styles.field}>
                      <FormField mode={mode} label={t('eventCityLabel')} value={draft.city} onChangeText={(value) => setDraft((current) => ({ ...current, city: value }))} maxLength={120} />
                    </View>
                    <View style={styles.field}>
                      <FormField mode={mode} label={t('eventCountryLabel')} value={draft.country} onChangeText={(value) => setDraft((current) => ({ ...current, country: value }))} maxLength={100} />
                    </View>
                    <View style={{ width: '100%' }}>
                      <FormField mode={mode} label={t('eventDescriptionLabel')} value={draft.description} onChangeText={(value) => setDraft((current) => ({ ...current, description: value }))} placeholder={t('eventDescriptionPlaceholder')} multiline numberOfLines={4} maxLength={5000} style={{ minHeight: 112, textAlignVertical: 'top' }} />
                      <Text style={{ color: palette.muted, fontSize: uiTokens.type.caption, marginTop: uiTokens.space.xs }}>{t('publishDescriptionHint')}</Text>
                    </View>
                  </View>

                  {formError && <Text accessibilityRole="alert" style={{ color: palette.danger, fontSize: uiTokens.type.label, marginTop: uiTokens.space.md }}>{formError}</Text>}
                  <View style={styles.formActions}>
                    <ActionButton mode={mode} label={t('cancel')} variant="secondary" disabled={saving} onPress={() => { setShowCreateForm(false); setEditingEventId(null); setFormError(null); }} />
                    <ActionButton mode={mode} label={t('saveDraft')} variant="secondary" loading={saving} disabled={saving} onPress={() => void saveDraft()} />
                    <ActionButton mode={mode} label={t('publishEvent')} leadingIcon={<Check size={16} />} loading={saving} disabled={saving} onPress={() => void saveDraft(true)} />
                  </View>
                </Surface>
              )}

              {savedFeedback && <Text style={{ color: palette.success, fontSize: uiTokens.type.label, marginBottom: uiTokens.space.md }}>{savedFeedback}</Text>}

              {activeSection === 'home' && events.length > 0 && (
                <Text style={{ color: palette.text, fontSize: uiTokens.type.title, fontWeight: '700', marginBottom: uiTokens.space.md }}>{t('recentEvents')}</Text>
              )}
              {renderEventList(activeSection === 'home' ? 3 : undefined)}
            </>
          ) : (
            <Surface mode={mode} style={{ width: '100%' }}>
              <Badge mode={mode} tone="neutral">{t('modulePendingLabel')}</Badge>
              <Text style={{ color: palette.text, fontSize: uiTokens.type.title, fontWeight: '700', marginTop: uiTokens.space.lg }}>{activeItem?.label}</Text>
              <Text style={{ color: palette.muted, fontSize: uiTokens.type.body, lineHeight: 24, marginTop: uiTokens.space.sm, maxWidth: 650 }}>{t('modulePendingNote')}</Text>
            </Surface>
          )}
        </ScrollView>
      </View>
    </View>
  );
}
