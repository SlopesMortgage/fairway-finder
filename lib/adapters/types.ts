// Shared adapter contract. Every platform adapter implements fetchAvailability()
// and returns rows already normalized to the shape of the Supabase `tee_times`
// table, so the fetch worker can upsert them directly.

export type DataTier = 1 | 2 | 3;

export interface CourseRef {
  id: string;                 // our internal course id (matches courses.json + DB course_id)
  name: string;
  platform: string;
  ids: Record<string, string>; // platform-specific ids (courseId/scheduleId, uuid, clubId, etc.)
  bookingUrl?: string;
}

// Normalized tee time, ready to upsert into the `tee_times` table.
export interface NormalizedTeeTime {
  course_id: string;
  tee_date: string;           // YYYY-MM-DD
  tee_time: string;           // HH:MM:SS
  holes: number;
  spots_available: number;
  spots_total: number;
  price_per_player: number | null;
  booking_url: string | null;
  source_tier: DataTier;
}

export interface FetchOptions {
  date: string;               // YYYY-MM-DD
  players?: number;           // default 1
  holes?: number;             // default 18
}

export interface FetchResult {
  ok: boolean;
  teeTimes: NormalizedTeeTime[];
  httpStatus: number | null;
  error?: string;             // set when ok === false
}

export type Adapter = (course: CourseRef, opts: FetchOptions) => Promise<FetchResult>;
