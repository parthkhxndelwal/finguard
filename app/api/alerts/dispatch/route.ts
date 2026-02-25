import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import FraudAlert from '@/models/FraudAlert';

export async function POST(request: Request) {
    try {
        const body = await request.json();
        await dbConnect();

        const alert = await FraudAlert.create(body);
        // Write to server-side alert log
        console.warn(`[ALERT DISPATCHED] FRAUD detected for account ${body.accountId}. Rules: ${body.triggerRule}`);

        return NextResponse.json({ success: true, alert });
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
