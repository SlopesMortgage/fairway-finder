import { NextRequest, NextResponse } from 'next/server'
import { runIngestion } from '@/lib/ingest'

export const runtime = 'nodejs'
export const maxDuration = 300

async function handler(request: NextRequest) {
  const auth = request.headers.get('authorization') ?? ''
  const secret = process.env.REFRESH_SECRET ?? ''

  if (!secret) {
    return NextResponse.json({ error: 'REFRESH_SECRET not configured' }, { status: 500 })
  }

  if (auth !== `Bearer ${secret}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const summary = await runIngestion()
  const status = summary.errors.length > 0 && summary.coursesProcessed === 0 ? 500 : 200
  return NextResponse.json(summary, { status })
}

export { handler as GET, handler as POST }
