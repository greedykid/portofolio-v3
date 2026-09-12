'use client';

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

export function detectClientEnvironment(): ClientEnvironment {
  if (typeof window === 'undefined') {
    return {
      browser: 'Unknown',
      os: 'Unknown',
      device: 'Unknown',
      timezone: 'Unknown',
      screen: 'Unknown',
    };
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
    ) {
      return null;
    }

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
