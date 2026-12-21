import type { AttendingEventLinkOrigin } from '../app/attending/types/attending.types';

const ATTENDING_LANDING_ORIGIN = 'https://attending.hashpass.tech';
const GENERIC_ATTENDING_ORIGIN = 'https://hashpass.club';
const CORE_ATTENDING_EVENT_SLUGS = new Set([
  'bsl',
  'bsl2025',
  'peru2026',
  'chile2026',
  'colombia2026',
  'cbweek',
  'cbweek2026',
]);

export function getAttendingLandingBrandUrl(): string {
  if (process.env.NODE_ENV === 'development') return '/';
  return process.env.NEXT_PUBLIC_ATTENDING_SITE_HOME_URL?.trim() || getAttendingLandingUrl();
}

export function getAttendingLandingUrl(): string {
  if (process.env.NODE_ENV === 'development') return '/attending/';
  const eventSlug = process.env.NEXT_PUBLIC_ATTENDING_SITE_EVENT_SLUG?.trim().toLowerCase();
  if (eventSlug && CORE_ATTENDING_EVENT_SLUGS.has(eventSlug)) {
    const routeSlug = eventSlug === 'cbweek2026' ? 'cbweek' : eventSlug;
    return `https://hashpass.tech/attending/${routeSlug}/`;
  }
  return `${ATTENDING_LANDING_ORIGIN}/`;
}

export function getGenericAttendingUrl(): string {
  return `${GENERIC_ATTENDING_ORIGIN}/attendings/`;
}

export function getGenericAttendingHref(): string {
  if (process.env.NODE_ENV === 'development') return '/attendings/custom/';
  return `${GENERIC_ATTENDING_ORIGIN}/attendings/custom/`;
}

export function getGenericAttendingLandingHref(): string {
  if (process.env.NODE_ENV === 'development') return '/attendings/';
  return getGenericAttendingUrl();
}

export function getAttendingEventSubdomain(eventSlug: string): string {
  return eventSlug.trim().toLowerCase();
}

export function getAttendingEventUrl(eventSlug: string): string {
  const subdomain = getAttendingEventSubdomain(eventSlug);
  if (CORE_ATTENDING_EVENT_SLUGS.has(subdomain)) {
    const routeSlug = subdomain === 'cbweek2026' ? 'cbweek' : subdomain;
    return `https://hashpass.tech/attending/${routeSlug}/`;
  }
  return `https://${subdomain}.hashpass.tech/`;
}

/**
 * The artwork API publishes public links on an event tenant. Keep that URL
 * separate from a mirrored Club event page such as /attendings/bsl/.
 */
export function getAttendingArtworkPublishEventUrl(eventSlug: string, customEvent = false): string {
  return customEvent ? getGenericAttendingUrl() : getAttendingEventUrl(eventSlug);
}

export function getAttendingClubEventUrl(eventSlug: string): string {
  return `${GENERIC_ATTENDING_ORIGIN}/attendings/${getAttendingEventSubdomain(eventSlug)}/`;
}

export function getAttendingEventHref(
  eventSlug: string,
  linkOrigin: AttendingEventLinkOrigin = 'tenant',
): string {
  const subdomain = getAttendingEventSubdomain(eventSlug);
  if (linkOrigin === 'club' && (subdomain === 'bsl' || subdomain === 'cbweek')) {
    return `/attendings/${subdomain}`;
  }
  if (process.env.NODE_ENV === 'development') return `/attending/${subdomain}/`;
  return getAttendingEventUrl(subdomain);
}
