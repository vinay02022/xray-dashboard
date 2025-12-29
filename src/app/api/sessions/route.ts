import { NextResponse } from 'next/server';
import { xrayStore } from '@/lib/xray';

/**
 * GET /api/sessions
 * Returns all X-Ray sessions, sorted by creation time (newest first)
 */
export async function GET() {
  try {
    const sessions = xrayStore.getSessions();
    return NextResponse.json({ sessions });
  } catch (error) {
    console.error('Error fetching sessions:', error);
    return NextResponse.json(
      { error: 'Failed to fetch sessions' },
      { status: 500 }
    );
  }
}
