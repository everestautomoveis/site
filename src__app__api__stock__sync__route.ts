import { NextResponse, type NextRequest } from 'next/server';
import { revalidatePath } from 'next/cache';
import { getStock } from '@/lib/revendamais/stock';
import { purgeOrphans } from '@/lib/videos';

export const dynamic = 'force-dynamic';

/**
 * Sincronização forçada. Chamada por cron (Vercel Cron ou crontab do servidor)
 * alguns minutos depois de cada hora, quando o Revenda Mais já regerou o arquivo.
 * Protegida por CRON_SECRET: Authorization: Bearer <CRON_SECRET>
 */
async function handle(req: NextRequest) {
  const secret = process.env.CRON_SECRET;
  const auth = req.headers.get('authorization') ?? '';
  if (!secret || auth !== `Bearer ${secret}`) {
    return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
  }
  const stock = await getStock({ force: true });
  let purged = 0;
  if (stock.status === 'fresh') {
    purged = await purgeOrphans().catch(() => 0);
    revalidatePath('/', 'layout');
  }
  return NextResponse.json({
    status: stock.status,
    vehicles: stock.vehicles.length,
    rejected: stock.rejected,
    syncedAt: stock.syncedAt,
    feedDate: stock.feedDate,
    error: stock.error ?? null,
    orphanVideosPurged: purged,
  });
}

export const GET = handle;
export const POST = handle;
