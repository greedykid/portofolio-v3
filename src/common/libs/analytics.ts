import { addDoc, collection, onSnapshot, serverTimestamp, type Unsubscribe } from 'firebase/firestore';
import { db, isFirebaseConfigured } from '@/common/libs/firebase';

export interface GitHubStats {
  publicRepos: number;
  followers: number;
  following: number;
  createdAt: string;
  avatarUrl: string;
  bio: string;
}

export interface ClientEnvironment {
  browser: string;
  os: string;
  device: string;
  timezone: string;
  screen: string;
}

export interface SiteDailyStats {
  id: string;
  date: string;
  pageviews: number;
  visitors: number;
  sessions: number;
  pages: Record<string, number>;
  browsers: Record<string, number>;
  devices: Record<string, number>;
  operatingSystems: Record<string, number>;
}

export function detectClientEnvironment(): ClientEnvironment {
  if (typeof window === 'undefined') {
    return { browser: 'Unknown', os: 'Unknown', device: 'Unknown', timezone: 'Unknown', screen: 'Unknown' };
  }

  const ua = navigator.userAgent;
  let browser = 'Other browser';
  if (/edg/i.test(ua)) browser = 'Edge';
  else if (/firefox|fxios/i.test(ua)) browser = 'Firefox';
  else if (/safari/i.test(ua) && !/chrome/i.test(ua)) browser = 'Safari';
  else if (/opr\//i.test(ua)) browser = 'Opera';
  else if (/chrome|crios/i.test(ua)) browser = 'Chrome';

  let os = 'Other OS';
  if (/windows nt/i.test(ua)) os = 'Windows';
  else if (/macintosh|mac os x/i.test(ua)) os = 'macOS';
  else if (/android/i.test(ua)) os = 'Android';
  else if (/iphone|ipad|ipod/i.test(ua)) os = 'iOS';
  else if (/linux/i.test(ua)) os = 'Linux';

  let device = 'Desktop';
  if (/tablet|ipad/i.test(ua)) device = 'Tablet';
  else if (/mobile/i.test(ua)) device = 'Mobile';

  return {
    browser,
    os,
    device,
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'Unknown',
    screen: `${window.screen.width}x${window.screen.height}`,
  };
}

const SESSION_KEY = 'site_analytics_session_v1';
const VISITOR_KEY = 'site_analytics_visitor_v1';
const LAST_VIEW_KEY = 'site_analytics_last_view_v1';

function createId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID();
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function getStorageId(storage: Storage, key: string): string {
  let value = storage.getItem(key);
  if (!value) {
    value = createId();
    storage.setItem(key, value);
  }
  return value;
}

export async function trackPageView(pathname: string): Promise<void> {
  if (!isFirebaseConfigured || typeof window === 'undefined') return;

  try {
    const path = pathname.split('?')[0].slice(0, 200) || '/';
    const now = Date.now();
    const lastView = sessionStorage.getItem(LAST_VIEW_KEY);
    if (lastView) {
      const [lastPath, lastTime] = lastView.split('|');
      if (lastPath === path && now - Number(lastTime) < 2000) return;
    }
    sessionStorage.setItem(LAST_VIEW_KEY, `${path}|${now}`);
    const environment = detectClientEnvironment();

    await addDoc(collection(db, 'site_events'), {
      event: 'page_view',
      path,
      sessionId: getStorageId(sessionStorage, SESSION_KEY),
      visitorId: getStorageId(localStorage, VISITOR_KEY),
      device: environment.device,
      browser: environment.browser,
      os: environment.os,
      screen: environment.screen,
      timezone: environment.timezone,
      referrer: document.referrer.slice(0, 500),
      createdAt: serverTimestamp(),
    });
  } catch {
    // Analytics failures must never block navigation.
  }
}

export async function fetchLiveGitHubStats(username = 'greedykid'): Promise<GitHubStats | null> {
  try {
    const res = await fetch(`https://api.github.com/users/${username}`, {
      headers: { Accept: 'application/vnd.github+json' },
      cache: 'no-store',
    });
    if (!res.ok) return null;
    const data = await res.json();
    if (
      typeof data.public_repos !== 'number' ||
      typeof data.followers !== 'number' ||
      typeof data.following !== 'number' ||
      typeof data.created_at !== 'string'
    ) return null;

    return {
      publicRepos: data.public_repos,
      followers: data.followers,
      following: data.following,
      createdAt: data.created_at,
      avatarUrl: typeof data.avatar_url === 'string' ? data.avatar_url : '',
      bio: typeof data.bio === 'string' ? data.bio : '',
    };
  } catch {
    return null;
  }
}

function toNumber(value: unknown): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : 0;
}

function toNumberMap(value: unknown): Record<string, number> {
  if (!value || typeof value !== 'object') return {};
  return Object.fromEntries(
    Object.entries(value).filter(([, item]) => typeof item === 'number' && Number.isFinite(item))
  ) as Record<string, number>;
}

function normalizeStats(id: string, value: Record<string, unknown>): SiteDailyStats {
  return {
    id,
    date: typeof value.date === 'string' ? value.date : id,
    pageviews: toNumber(value.pageviews),
    visitors: toNumber(value.visitors),
    sessions: toNumber(value.sessions),
    pages: toNumberMap(value.pages),
    browsers: toNumberMap(value.browsers),
    devices: toNumberMap(value.devices),
    operatingSystems: toNumberMap(value.operatingSystems),
  };
}

export function subscribeToSiteStats(
  onData: (rows: SiteDailyStats[]) => void,
  onError: () => void
): Unsubscribe {
  if (!isFirebaseConfigured) {
    onData([]);
    return () => undefined;
  }

  return onSnapshot(
    collection(db, 'site_stats'),
    (snapshot) => {
      const rows = snapshot.docs
        .map((docSnap) => normalizeStats(docSnap.id, docSnap.data()))
        .sort((a, b) => a.date.localeCompare(b.date));
      onData(rows);
    },
    onError
  );
}
