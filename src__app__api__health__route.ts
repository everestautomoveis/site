import { NextResponse } from 'next/server';
import { getStock } from '@/lib/revendamais/stock';

export const dynamic = 'force-dynamic';

/** Estado da integração para monitoramento (sem dados sensíveis). */
export async function GET() {
  const s = await getStock();
  return NextResponse.json(
    { stock: s.status, vehicles: s.vehicles.length, syncedAt: s.syncedAt, feedDate: s.feedDate },
    { status: s.status === 'unavailable' ? 503 : 200, headers: { 'Cache-Control': 'no-store' } },
  );
}
