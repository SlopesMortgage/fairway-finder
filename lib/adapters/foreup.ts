// foreUP public booking widget API.
// IMPORTANT: booking_class must equal schedule_id (the guest/public sheet).
// Using the stored bookingClass (a member-class id) triggers {"success":false,"msg":"You have been logged out."}.

import type { Adapter, FetchResult, NormalizedTeeTime } from './types';

const UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 ' +
  '(KHTML, like Gecko) Chrome/128.0.0.0 Safari/537.36';

function toForeUpDate(iso: string): string {
  const [y, m, d] = iso.split('-');
  return `${m}-${d}-${y}`;
}

interface ForeUpSlot {
  time: string;
  available_spots: number;
  green_fee?: number | null;
  green_fee_18?: number | null;
  green_fee_9?: number | null;
  holes?: number | string;
}

export const fetchForeUp: Adapter = async (course, opts): Promise<FetchResult> => {
  const { courseId, scheduleId } = course.ids;

  if (!courseId || !scheduleId) {
    return { ok: false, teeTimes: [], httpStatus: null, error: 'missing courseId/scheduleId' };
  }

  const url = new URL('https://foreupsoftware.com/index.php/api/booking/times');
  url.searchParams.set('time', 'all');
  url.searchParams.set('date', toForeUpDate(opts.date));
  url.searchParams.set('holes', 'all');
  url.searchParams.set('players', '0');
  // bookingClass='none' means the foreUP page has booking_class:false — omit the param.
  // bookingClass present: use the stored value (e.g. a course-specific public sheet id).
  // bookingClass absent: fall back to scheduleId (the standard guest-sheet value).
  const { bookingClass } = course.ids;
  if (bookingClass !== 'none') {
    url.searchParams.set('booking_class', bookingClass ?? scheduleId);
  }
  url.searchParams.set('schedule_id', scheduleId);
  url.searchParams.set('api_key', 'no_limits');
  url.searchParams.set('facility_id', courseId);

  try {
    const res = await fetch(url, {
      headers: {
        'User-Agent': UA,
        'Accept': 'application/json',
        'X-Requested-With': 'XMLHttpRequest',
        'Referer': `https://foreupsoftware.com/index.php/booking/${courseId}/${scheduleId}`,
      },
    });

    if (!res.ok) return { ok: false, teeTimes: [], httpStatus: res.status, error: `HTTP ${res.status}` };

    const data = (await res.json()) as unknown;

    if (
      data !== null &&
      typeof data === 'object' &&
      !Array.isArray(data) &&
      (data as { success?: boolean }).success === false
    ) {
      const msg = (data as { msg?: string }).msg ?? 'foreUP returned success:false';
      return { ok: false, teeTimes: [], httpStatus: res.status, error: msg };
    }

    const slots: ForeUpSlot[] = Array.isArray(data) ? (data as ForeUpSlot[]) : [];

    // Expand "9/18" slots into separate 9-hole and 18-hole entries; skip zero-availability slots.
    type ExpandedSlot = Omit<ForeUpSlot, 'holes'> & { holes: number };
    const expanded: ExpandedSlot[] = [];
    for (const s of slots) {
      if (s.available_spots <= 0) continue;
      if (s.holes === '9/18') {
        expanded.push({ ...s, holes: 9 });
        expanded.push({ ...s, holes: 18 });
      } else {
        expanded.push({ ...s, holes: typeof s.holes === 'number' ? s.holes : 18 });
      }
    }

    // Deduplicate by (tee_time, holes) — foreUP sometimes returns duplicate rows.
    const seen = new Map<string, ExpandedSlot>();
    for (const s of expanded) {
      const key = `${s.time}|${s.holes}`;
      const prev = seen.get(key);
      if (!prev || s.available_spots > prev.available_spots) seen.set(key, s);
    }

    const teeTimes: NormalizedTeeTime[] = Array.from(seen.values()).map((s) => ({
      course_id: course.id,
      tee_date: opts.date,
      tee_time: normalizeTime(s.time),
      holes: s.holes,
      spots_available: s.available_spots,
      spots_total: 4,
      price_per_player: s.green_fee ?? s.green_fee_18 ?? s.green_fee_9 ?? null,
      booking_url: course.bookingUrl ?? null,
      source_tier: 1,
    }));

    return { ok: true, teeTimes, httpStatus: res.status };
  } catch (e) {
    return { ok: false, teeTimes: [], httpStatus: null, error: (e as Error).message };
  }
};

// "2026-07-04 07:10" -> "07:10:00" ; "07:10" -> "07:10:00"
function normalizeTime(t: string): string {
  const hhmm = t.includes(' ') ? t.split(' ')[1] : t;
  return hhmm.length === 5 ? `${hhmm}:00` : hhmm;
}
