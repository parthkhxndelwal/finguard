import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Transaction from '@/models/Transaction';

export async function GET() {
    try {
        await dbConnect();
        // Fetch latest 50 for live feed
        const txs = await Transaction.find().sort({ timestamp: -1 }).limit(50).lean();
        return NextResponse.json(txs);
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
