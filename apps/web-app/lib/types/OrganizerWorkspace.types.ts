import type { LucideIcon } from 'lucide-react';
import type { User } from '@supabase/supabase-js';

export type OrganizerLoadState = 'loading' | 'ready' | 'error';

export interface OrganizerWorkspaceProps {
  user: User;
}

export type OrganizerSectionId =
  | 'home'
  | 'events'
  | 'statistics'
  | 'attendees'
  | 'tickets'
  | 'promoters'
  | 'coupons'
  | 'orders'
  | 'billing'
  | 'budget'
  | 'bar'
  | 'shop'
  | 'support'
  | 'marketing'
  | 'email'
  | 'whatsapp'
  | 'media'
  | 'api'
  | 'settings';

export interface OrganizerNavItem {
  id: OrganizerSectionId;
  label: string;
  icon: LucideIcon;
  nested?: boolean;
}

export interface OrganizerNavGroup {
  heading: string | null;
  items: OrganizerNavItem[];
}

export interface OrganizerEventRecord {
  id: string;
  name: string;
  slug: string;
  status: 'draft' | 'published' | 'archived';
  starts_at: string | null;
  ends_at?: string | null;
  timezone: string;
  venue_name: string | null;
  city: string | null;
  country: string | null;
  description?: string | null;
  created_at: string;
}

export interface OrganizerEventDraft {
  name: string;
  slug: string;
  startsLocal: string;
  endsLocal: string;
  timezone: string;
  venueName: string;
  city: string;
  country: string;
  description: string;
}
