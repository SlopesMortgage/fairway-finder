export type County = 'utah_county' | 'salt_lake_county' | 'davis_county' | 'washington_county' | 'wasatch_county' | 'weber_county'
export type CourseType = 'public' | 'municipal' | 'semi_private' | 'private'
export type DataTier = 1 | 2 | 3

export interface Course {
  id: string
  name: string
  slug: string
  county: County
  city: string
  type: CourseType
  holes: number
  par: number | null
  yardage: number | null
  address: string | null
  booking_platform: string | null
  booking_url: string | null
  tee_time_feed_url: string | null
  phone: string | null
  website: string | null
  logo_url: string | null
  cover_image_url: string | null
  is_active: boolean
  data_tier: DataTier
}

export interface TeeTime {
  id: string
  course_id: string
  tee_date: string      // ISO date
  tee_time: string      // HH:MM:SS
  holes: number
  spots_available: number
  spots_total: number
  price_per_player: number | null
  booking_url: string | null
  source_tier: DataTier
  fetched_at: string
}
