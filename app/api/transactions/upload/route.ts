import { NextResponse } from 'next/server';
import { workerPool } from '@/lib/engine/WorkerPool';
import { ITransaction, TransactionType } from '@/types';

// Simulating Java's BufferedReader by processing a file stream
export async function POST(request: Request) {
    try {
        const formData = await request.formData();
        const file = formData.get('file') as File;

        if (!file) {
            return NextResponse.json({ error: 'No file uploaded' }, { status: 400 });
        }

        const text = await file.text();
        // Equivalent of BufferedReader.readLine() in a loop
        const lines = text.split(/\r?\n/);

        const txs: ITransaction[] = [];
        for (const line of lines) {
            if (!line.trim()) continue;

            // Expected CSV format: timestamp, transactionId, accountId, transactionType, amount, location, deviceId
            const parts = line.split(',').map(s => s.trim());
            if (parts.length >= 7) {
                txs.push({
                    timestamp: parseInt(parts[0], 10) * 1000, // convert epoch to ms if needed, or assume ms
                    transactionId: parts[1],
                    accountId: parts[2],
                    transactionType: parts[3] as TransactionType,
                    amount: parseFloat(parts[4]),
                    location: parts[5],
                    deviceId: parts[6]
                });
            }
        }

        // Submit to ingestion queue
        for (const tx of txs) {
            workerPool.ingestTransaction(tx);
        }

        return NextResponse.json({ success: true, count: txs.length, message: `Queued ${txs.length} transactions from file.` });
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
