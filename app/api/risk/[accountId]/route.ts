import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import RiskSnapshot from '@/models/RiskSnapshot';
import { memoryStore } from '@/lib/engine/MemoryStore';
import { workerPool } from '@/lib/engine/WorkerPool';

export async function GET(request: Request, { params }: { params: Promise<{ accountId: string }> }) {
    try {
        await dbConnect();
        const resolvedParams = await params;
        const { accountId } = resolvedParams;

        // Get historical snapshots
        const history = await RiskSnapshot.find({ accountId }).sort({ timestamp: -1 }).limit(10).lean();

        // Get live window stats
        const liveStats = memoryStore.getAccountStats(accountId, Date.now());
        const processedState = workerPool.lastProcessedStats.get(accountId);

        return NextResponse.json({
            accountId,
            liveStats,
            processedState,
            history
        });
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
