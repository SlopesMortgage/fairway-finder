import type { Adapter, FetchResult, NormalizedTeeTime } from './types';

const API_URL = 'https://api.membersports.com/api/v1/golfclubs/onlineBookingTeeTimes';
const API_KEY = 'A9814038-9E19-4683-B171-5A06B39147FC';
const UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 ' +
  '(KHTML, like Gecko) Chrome/128.0.0.0 Safari/537.36';

interface MsItem {
  teeTime: number;
  // maximumPlayersPerBooking may be absent; fall back to 4 per FETCH_RECIPES.md
  maximumPlayersPerBooking?: number | null;
  minimumNumberOfPlayers: number;
  playerCount: number;
  hide: boolean;
  bookingNotAllowed: boolean;
  golfCourseNumberOfHoles: number;
  price: number | null;
}

interface MsGroup {
  items: MsItem[];
}

export const fetchMemberSports: Adapter = async (course, opts): Promise<FetchResult> => {
  const { clubId, courseId } = course.ids;

  if (!clubId || !courseId) {
    return { ok: false, teeTimes: [], httpStatus: null, error: 'missing clubId/courseId' };
  }

  const bookingUrl =
    course.bookingUrl ?? `https://app.membersports.com/tee-times/${clubId}/${courseId}/0`;

  try {
    const res = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json; charset=UTF-8',
        'Accept': 'application/json',
        'Referer': 'https://app.membersports.com/',
        'x-api-key': API_KEY,
        'Authorization': 'Bearer null',
        'User-Agent': UA,
      },
      body: JSON.stringify({
        configurationTypeId: 0,
        date: opts.date,
        golfClubGroupId: 0,
        golfClubId: parseInt(clubId, 10),
        golfCourseId: parseInt(courseId, 10),
        groupSheetTypeId: 0,
      }),
    });

    if (!res.ok) return { ok: false, teeTimes: [], httpStatus: res.status, error: `HTTP ${res.status}` };

    const data = (await res.json()) as unknown;
    const groups: MsGroup[] = Array.isArray(data) ? (data as MsGroup[]) : [];

    // Deduplicate by (tee_time, holes) — keep highest available; prevents ON CONFLICT batch errors.
    const seen = new Map<string, NormalizedTeeTime>();

    for (const group of groups) {
      for (const item of group.items ?? []) {
        if (item.hide || item.bookingNotAllowed) continue;

        // maximumPlayersPerBooking is absent from many responses; fall back to 4
        const maxPlayers = item.maximumPlayersPerBooking != null ? item.maximumPlayersPerBooking : 4;
        const booked = item.playerCount ?? 0;
        const available = Math.max(0, maxPlayers - booked);

        if (available < item.minimumNumberOfPlayers) continue;

        const h = Math.floor(item.teeTime / 60);
        const m = item.teeTime % 60;
        const teeTimeStr = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:00`;
        const holes = item.golfCourseNumberOfHoles;
        const key = `${teeTimeStr}|${holes}`;

        const existing = seen.get(key);
        if (existing && existing.spots_available >= available) continue;

        seen.set(key, {
          course_id: course.id,
          tee_date: opts.date,
          tee_time: teeTimeStr,
          holes,
          spots_available: available,
          spots_total: maxPlayers,
          price_per_player: typeof item.price === 'number' ? item.price : null,
          booking_url: bookingUrl,
          source_tier: 1,
        });
      }
    }

    return { ok: true, teeTimes: Array.from(seen.values()), httpStatus: res.status };
  } catch (e) {
    return { ok: false, teeTimes: [], httpStatus: null, error: (e as Error).message };
  }
};
