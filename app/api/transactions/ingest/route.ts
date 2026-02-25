import { NextResponse } from 'next/server';
import { workerPool } from '@/lib/engine/WorkerPool';

export async function POST(request: Request) {
    try {
        const body = await request.json();

        let txs = Array.isArray(body) ? body : [body];

        // Asynchronous ingestion queue
        txs.forEach(tx => workerPool.ingestTransaction(tx));

        return NextResponse.json({ success: true, message: `Ingested ${txs.length} transactions` });
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 400 });
    }
}
