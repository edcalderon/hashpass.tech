'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  ArrowRight, CalendarDays, Check, Compass, Copy,
  ExternalLink, Globe2, LayoutDashboard, MapPin, Menu, Plus,
  Search, Share2, Sparkles, Users,
} from 'lucide-react';
import { SignInModal } from '../components/SignInModal';
import { useSession } from '../components/SessionProvider';
import { supabaseClient } from '../../lib/supabase-client';
import type { PublishedEvent } from './types/EventsExperience.types';
import styles from './events.module.css';

type View = 'discover' | 'calendar' | 'host' | 'profile';

// These showcase cards point to each organizer's canonical event site. New
// organizer events use the public event view on this page instead.
const upcomingEvents = [
  { month: 'MAY', day: '13', title: 'Blockchain Summit Latam · Perú', meta: 'Lima, Peru · May 13–15', tone: 'sunset', href: 'https://blockchainsummit.la/peru2026/' },
  { month: 'AUG', day: '05', title: 'Blockchain Summit Latam · Chile', meta: 'Santiago, Chile · Aug 5–7', tone: 'violet', href: 'https://blockchainsummit.la/chile2026/' },
  { month: 'NOV', day: '04', title: 'Blockchain Summit Latam · Colombia', meta: 'Bogotá, Colombia · Nov 4–6', tone: 'cyan', href: 'https://blockchainsummit.la/colombia2026/' },
] as const;

const benefits = [
  ['A page people remember', 'Your event, schedule, venue, and organizers in one polished, shareable home.'],
  ['RSVPs without friction', 'One clear link for registration, confirmations, calendar saves, and attendee updates.'],
  ['A community that compounds', 'Every event strengthens your organizer profile and your attendees’ public calendars.'],
] as const;

function formatPublicEventDate(value: string | null, timezone: string): string | null {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  try {
    return new Intl.DateTimeFormat(undefined, {
      dateStyle: 'full',
      timeStyle: 'short',
      timeZone: timezone || 'UTC',
    }).format(date);
  } catch {
    return date.toLocaleString();
  }
}

export function EventsExperience() {
  const router = useRouter();
  const { user } = useSession();
  const [view, setView] = useState<View>('discover');
  const [signInOpen, setSignInOpen] = useState(false);
  const [hostIntent, setHostIntent] = useState(false);
  const [copied, setCopied] = useState(false);
  const [mobileNav, setMobileNav] = useState(false);
  const [publicEventSlug, setPublicEventSlug] = useState<string | null>(null);
  const [publicEvent, setPublicEvent] = useState<PublishedEvent | null>(null);
  const [publicEventState, setPublicEventState] = useState<'none' | 'loading' | 'ready' | 'missing' | 'error'>('none');

  const title = useMemo(() => ({
    discover: 'Find your next room.', calendar: 'Your calendar, made social.',
    host: 'Events you’re building.', profile: 'Your public presence.',
  }[view]), [view]);

  const openOnboarding = () => {
    if (user) {
      router.push('/panel?createEvent=1');
      return;
    }
    setHostIntent(true);
    setSignInOpen(true);
  };

  useEffect(() => {
    if (!user || !hostIntent) return;
    setHostIntent(false);
    setSignInOpen(false);
    router.push('/panel?createEvent=1');
  }, [hostIntent, router, user]);

  useEffect(() => {
    const slug = new URLSearchParams(window.location.search).get('event');
    if (!slug) return;
    setPublicEventSlug(slug);
    setPublicEventState('loading');
    let active = true;
    async function loadPublicEvent() {
      try {
        const { data, error } = await supabaseClient()
          .from('events')
          .select('name, slug, starts_at, ends_at, timezone, venue_name, city, country, description')
          .eq('slug', slug)
          .eq('status', 'published')
          .maybeSingle();
        if (error) throw error;
        if (!active) return;
        setPublicEvent((data || null) as PublishedEvent | null);
        setPublicEventState(data ? 'ready' : 'missing');
      } catch {
        if (active) setPublicEventState('error');
      }
    }
    void loadPublicEvent();
    return () => { active = false; };
  }, []);

  const leavePublicEvent = () => {
    setPublicEventSlug(null);
    setPublicEvent(null);
    setPublicEventState('none');
    const url = new URL(window.location.href);
    url.searchParams.delete('event');
    window.history.replaceState({}, '', `${url.pathname}${url.search}${url.hash}`);
  };

  const copyProfile = async () => {
    await navigator.clipboard?.writeText('https://hashpass.tech/events/@yourname');
    setCopied(true); window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className={styles.shell}>
      <header className={styles.header}>
        <button className={styles.brand} onClick={() => { leavePublicEvent(); setView('discover'); }} aria-label="HASHPASS Events home">
          <span className={styles.brandMark}>H</span><span>hashpass</span><b>events</b>
        </button>
        <nav className={`${styles.nav} ${mobileNav ? styles.navOpen : ''}`} aria-label="Main navigation">
          <NavButton icon={<Compass />} label="Discover" active={view === 'discover'} onClick={() => { leavePublicEvent(); setView('discover'); }} />
          <NavButton icon={<CalendarDays />} label="Calendar" active={view === 'calendar'} onClick={() => { leavePublicEvent(); setView('calendar'); }} />
          <NavButton icon={<LayoutDashboard />} label="Host" active={view === 'host'} onClick={() => { leavePublicEvent(); setView('host'); }} />
        </nav>
        <div className={styles.headerActions}>
          <button className={styles.hostButton} onClick={openOnboarding}><Plus /> Create event</button>
          <button className={styles.avatar} onClick={() => { leavePublicEvent(); setView('profile'); }} aria-label="Open your profile">YC</button>
          <button className={styles.menuButton} onClick={() => setMobileNav(!mobileNav)} aria-label="Toggle navigation"><Menu /></button>
        </div>
      </header>

      <main>
        {publicEventSlug ? (
          <PublicEventView state={publicEventState} event={publicEvent} onClose={() => { leavePublicEvent(); setView('discover'); }} />
        ) : (
          <>
            {view === 'discover' && <Discover title={title} onCreate={openOnboarding} onCalendar={() => setView('calendar')} />}
            {view === 'calendar' && <CalendarView title={title} />}
            {view === 'host' && <HostView title={title} onCreate={openOnboarding} />}
            {view === 'profile' && <ProfileView title={title} copied={copied} onCopy={copyProfile} />}
          </>
        )}
      </main>

      <SignInModal
        open={signInOpen}
        onClose={() => {
          setSignInOpen(false);
          setHostIntent(false);
        }}
      />
    </div>
  );
}

function NavButton({ icon, label, active, onClick }: { icon: React.ReactNode; label: string; active: boolean; onClick: () => void }) {
  return <button className={active ? styles.navActive : ''} onClick={onClick}>{icon}{label}</button>;
}

function PublicEventView({ state, event, onClose }: { state: 'loading' | 'ready' | 'missing' | 'error' | 'none'; event: PublishedEvent | null; onClose: () => void }) {
  const starts = formatPublicEventDate(event?.starts_at || null, event?.timezone || 'UTC');
  const ends = formatPublicEventDate(event?.ends_at || null, event?.timezone || 'UTC');
  const location = [event?.venue_name, event?.city, event?.country].filter(Boolean).join(' · ');
  const message = state === 'loading'
    ? 'Loading event…'
    : state === 'missing'
      ? 'This event is not available.'
      : state === 'error'
        ? 'Could not load this event. Please try again.'
        : null;

  return (
    <>
      <section className={styles.hero}>
        <div className={styles.orbOne} /><div className={styles.orbTwo} />
        <div className={styles.heroInner}>
          <span className={styles.eyebrow}><Sparkles /> Public event</span>
          <h1>{event?.name || (state === 'loading' ? 'Loading event…' : 'Event details')}</h1>
          {message && <p role={state === 'error' ? 'alert' : undefined}>{message}</p>}
          {starts && <p><CalendarDays aria-hidden /> {starts}{ends ? ` — ${ends}` : ''} · {event?.timezone}</p>}
          {location && <p><MapPin aria-hidden /> {location}</p>}
          <div className={styles.heroLinks}><button onClick={onClose}><ArrowRight /> Explore events</button></div>
        </div>
      </section>
      {event && (
        <section className={styles.content}>
          <article className={styles.publicEventCard}>
            <span className={styles.kicker}>EVENT DETAILS</span>
            <h2>{event.name}</h2>
            <div className={styles.publicEventMeta}>
              {starts && <p><CalendarDays aria-hidden /> <span>{starts}{ends ? ` — ${ends}` : ''}</span></p>}
              {location && <p><MapPin aria-hidden /> <span>{location}</span></p>}
              <p><Globe2 aria-hidden /> <span>{event.timezone}</span></p>
            </div>
            {event.description && <div className={styles.publicEventDescription}>{event.description}</div>}
          </article>
        </section>
      )}
    </>
  );
}

function Discover({ title, onCreate, onCalendar }: { title: string; onCreate: () => void; onCalendar: () => void }) {
  return <>
    <section className={styles.hero}>
      <div className={styles.orbOne} /><div className={styles.orbTwo} />
      <div className={styles.heroInner}>
        <span className={styles.eyebrow}><Sparkles /> Built for real-world connection</span>
        <h1>{title}</h1>
        <p>Discover gatherings worth showing up for—or create one people won’t want to miss.</p>
        <div className={styles.search}><Search /><input aria-label="Search events" placeholder="Search events, cities, or communities"/><button>Explore</button></div>
        <div className={styles.heroLinks}><button onClick={onCreate}>Host an event <ArrowRight /></button><button onClick={onCalendar}>Share your calendar</button></div>
      </div>
    </section>

    <section className={styles.content}>
      <div className={styles.sectionHead}><div><span className={styles.kicker}>COMING UP</span><h2>Events with momentum</h2></div><button className={styles.textButton}>View all <ArrowRight /></button></div>
      <div className={styles.eventGrid}>{upcomingEvents.map((event) => <a
        className={styles.eventCard}
        key={event.title}
        href={event.href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`${event.title} — opens the event page in a new tab`}
      >
        <div className={`${styles.eventArt} ${styles[event.tone]}`}><div className={styles.artGrid}/><span>BSL<br/>2026</span><b>LATAM<br/>TOUR</b></div>
        <div className={styles.eventInfo}><div className={styles.dateTile}><span>{event.month}</span><strong>{event.day}</strong></div><div><h3>{event.title}</h3><p><MapPin /> {event.meta}</p><small>By Blockchain Summit Latam</small></div></div>
      </a>)}</div>
    </section>

    {/* Standalone call-for-speakers banner -- Colombia Blockchain Week (Medellín,
        Dec 11-12) runs its own CFP and is a different event/organizer than the
        "Blockchain Summit Latam · Colombia" card above, so this is kept as its
        own clearly-labeled section rather than attached to that card. */}
    <section className={styles.speakerBanner}>
      <div className={styles.speakerBannerCard}>
        <div className={styles.speakerBannerText}>
          <span className={styles.kicker}>CALL FOR SPEAKERS</span>
          <h2>Become a speaker at Colombia Blockchain Week.</h2>
          <p>Share your work with Medellín’s blockchain community — applications for Colombia Blockchain Week 2026 are open now.</p>
        </div>
        <a
          className={styles.primary}
          href="https://colombiablockchainweek.com/ser-speaker#postulacion"
          target="_blank"
          rel="noopener noreferrer"
        >
          Apply to speak <ArrowRight />
        </a>
      </div>
    </section>

    <section className={styles.hostStory}>
      <div><span className={styles.kicker}>FOR ORGANIZERS</span><h2>Your community deserves more than a signup form.</h2><p>Give every gathering a beautiful home and every guest a reason to stay connected.</p><button className={styles.primary} onClick={onCreate}>Start hosting <ArrowRight /></button></div>
      <div className={styles.benefitList}>{benefits.map(([heading, body], index) => <div key={heading}><span>0{index + 1}</span><div><h3>{heading}</h3><p>{body}</p></div></div>)}</div>
    </section>
  </>;
}

function CalendarView({ title }: { title: string }) {
  return <section className={styles.page}><PageIntro eyebrow="CALENDAR" title={title} body="Collect your RSVPs in one place, follow calendars you trust, and let people know where you’ll be." />
    <div className={styles.calendarLayout}><aside className={styles.miniCalendar}><div><button>‹</button><b>October 2026</b><button>›</button></div><div className={styles.weekdays}>{['M','T','W','T','F','S','S'].map((d,i)=><span key={`${d}-${i}`}>{d}</span>)}</div><div className={styles.days}>{Array.from({length:35},(_,i)=><span className={i===17 ? styles.today : ''} key={i}>{i < 3 ? '' : i-2}</span>)}</div></aside>
      <div className={styles.agenda}><div className={styles.agendaHead}><div><h2>October 15</h2><p>Thursday · 2 events</p></div><button className={styles.secondary}><Share2 /> Share calendar</button></div>
        {upcomingEvents.slice(0,2).map((event,i)=><article key={event.title}><time>{i ? '4:30 PM' : '9:00 AM'}</time><div className={styles.timelineDot}/><div><span className={styles.status}>{i ? 'Going' : 'Saved'}</span><h3>{event.title}</h3><p><MapPin/> {event.meta}</p></div></article>)}
      </div></div></section>;
}

function HostView({ title, onCreate }: { title: string; onCreate: () => void }) {
  return <section className={styles.page}><PageIntro eyebrow="ORGANIZER STUDIO" title={title} body="Create, publish, and understand every event from one calm workspace." action={<button className={styles.primary} onClick={onCreate}><Plus/> New event</button>} />
    <div className={styles.metrics}>{[['0','Upcoming'],['0','Total RSVPs'],['—','Conversion'],['0','Followers']].map(([n,l])=><div key={l}><strong>{n}</strong><span>{l}</span></div>)}</div>
    <div className={styles.emptyState}><div className={styles.emptyIcon}><CalendarDays/></div><h2>Your first event starts here.</h2><p>Set the details, personalize the page, invite collaborators, and share your RSVP link.</p><button className={styles.primary} onClick={onCreate}>Create your first event <ArrowRight/></button></div>
  </section>;
}

function ProfileView({ title, copied, onCopy }: { title: string; copied: boolean; onCopy: () => void }) {
  return <section className={styles.profilePage}><PageIntro eyebrow="PUBLIC PROFILE" title={title} body="One link for who you are, the communities you organize, and everywhere you’re going." />
    <div className={styles.profileCard}><div className={styles.profileCover}/><div className={styles.profileBody}><div className={styles.bigAvatar}>YC</div><div className={styles.profileButtons}><button onClick={onCopy} className={styles.secondary}>{copied ? <Check/> : <Copy/>}{copied ? 'Copied' : 'Copy link'}</button><button className={styles.iconOnly} aria-label="Open public profile"><ExternalLink/></button></div><h2>Your community</h2><p className={styles.handle}>@yourname · Medellín, Colombia</p><p>Events, people, and ideas worth gathering around.</p><div className={styles.socialLinks}><span><Globe2/> yoursite.com</span><span><Users/> 0 followers</span></div><div className={styles.profileTabs}><button className={styles.profileTabActive}>Upcoming</button><button>Past</button><button>Hosting</button></div><div className={styles.profileEmpty}><CalendarDays/><p>Your public events and RSVPs will appear here.</p></div></div></div>
  </section>;
}

function PageIntro({ eyebrow, title, body, action }: { eyebrow: string; title: string; body: string; action?: React.ReactNode }) {
  return <div className={styles.pageIntro}><div><span className={styles.kicker}>{eyebrow}</span><h1>{title}</h1><p>{body}</p></div>{action}</div>;
}
