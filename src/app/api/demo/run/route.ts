import { NextResponse } from 'next/server';
import { runCompetitorPipeline } from '@/lib/demo/competitorPipeline';
import { xrayStore } from '@/lib/xray';

/**
 * POST /api/demo/run
 * Runs the demo competitor selection pipeline and returns the session ID
 */
export async function POST() {
  try {
    const sessionId = await runCompetitorPipeline();
    const session = xrayStore.getSession(sessionId);

    return NextResponse.json({
      success: true,
      sessionId,
      session
    });
  } catch (error) {
    console.error('Error running demo pipeline:', error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to run demo pipeline'
      },
      { status: 500 }
    );
  }
}
