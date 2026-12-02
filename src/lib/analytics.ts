import { supabase } from './supabase';

const SESSION_KEY = 'storynest_visit_session';

function detectTrafficSource(utmSource: string | null, referrer: string): string {
  const src = (utmSource || '').toLowerCase();
  const ref = referrer.toLowerCase();
  const combined = `${src} ${ref}`;

  if (combined.includes('instagram') || src === 'ig') return 'Instagram';
  if (combined.includes('facebook') || combined.includes('fb.com') || combined.includes('l.fb') || src === 'fb') return 'Facebook';
  if (combined.includes('youtube') || combined.includes('youtu.be') || src === 'yt') return 'YouTube';
  if (combined.includes('tiktok')) return 'TikTok';
  if (combined.includes('pinterest') || combined.includes('pin.it')) return 'Pinterest';
  if (combined.includes('twitter') || combined.includes('x.com') || combined.includes('t.co')) return 'X / Twitter';
  if (combined.includes('whatsapp') || combined.includes('wa.me')) return 'WhatsApp';
  if (combined.includes('google')) return 'Google';
  if (utmSource) return utmSource;
  if (referrer && !referrer.includes(window.location.hostname)) return 'Referral';
  return 'Direct';
}

function detectDeviceType(): string {
  const ua = navigator.userAgent.toLowerCase();
  if (/ipad|tablet/.test(ua)) return 'tablet';
  if (/mobile|iphone|android/.test(ua)) return 'mobile';
  return 'desktop';
}

function fallbackCountryFromTimezone(): { code: string; name: string } {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
    if (tz.startsWith('Europe/London')) return { code: 'GB', name: 'United Kingdom (approx)' };
    if (tz.startsWith('America/New_York') || tz.startsWith('America/Chicago') || tz.startsWith('America/Denver') || tz.startsWith('America/Los_Angeles')) {
      return { code: 'US', name: 'United States (approx)' };
    }
    if (tz.startsWith('America/Toronto') || tz.startsWith('America/Vancouver')) return { code: 'CA', name: 'Canada (approx)' };
    if (tz.startsWith('Asia/Karachi')) return { code: 'PK', name: 'Pakistan (approx)' };
    if (tz.startsWith('Asia/Kolkata')) return { code: 'IN', name: 'India (approx)' };
    if (tz.startsWith('Australia/')) return { code: 'AU', name: 'Australia (approx)' };
    if (tz.startsWith('Asia/Dubai')) return { code: 'AE', name: 'UAE (approx)' };
  } catch {
    // ignore
  }
  return { code: 'UNKNOWN', name: 'Unknown' };
}

async function detectGeo(): Promise<{ code: string; name: string; city: string | null }> {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3000);
    const res = await fetch('https://ipwho.is/?fields=success,country,country_code,city', {
      signal: controller.signal,
    });
    clearTimeout(timer);
    if (res.ok) {
      const data = (await res.json()) as {
        success?: boolean;
        country?: string;
        country_code?: string;
        city?: string;
      };
      if (data.success && data.country_code) {
        return {
          code: data.country_code,
          name: data.country || data.country_code,
          city: data.city || null,
        };
      }
    }
  } catch {
    // Blocked by ad-blocker or offline — use timezone fallback
  }
  const fb = fallbackCountryFromTimezone();
  return { code: fb.code, name: fb.name, city: null };
}

export async function trackSessionVisit() {
  if (!supabase) return;
  try {
    const existing = sessionStorage.getItem(SESSION_KEY);
    if (existing) return;

    const sessionId =
      typeof crypto !== 'undefined' && crypto.randomUUID
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    sessionStorage.setItem(SESSION_KEY, sessionId);

    const params = new URLSearchParams(window.location.search);
    const utmSource = params.get('utm_source');
    const utmMedium = params.get('utm_medium');
    const utmCampaign = params.get('utm_campaign');
    const referrer = document.referrer || '';
    const trafficSource = detectTrafficSource(utmSource, referrer);
    const deviceType = detectDeviceType();
    const landingPath = `${window.location.pathname}${window.location.search}`.slice(0, 200);

    const geo = await detectGeo();

    await supabase.rpc('log_visit', {
      p_session_id: sessionId,
      p_landing_path: landingPath,
      p_traffic_source: trafficSource,
      p_utm_source: utmSource,
      p_utm_medium: utmMedium,
      p_utm_campaign: utmCampaign,
      p_referrer: referrer || null,
      p_country_code: geo.code,
      p_country_name: geo.name,
      p_city: geo.city,
      p_device_type: deviceType,
    });
  } catch {
    // Ignore silently if visitor_events migration hasn't been run yet
  }
}
