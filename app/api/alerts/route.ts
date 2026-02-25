import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import FraudAlert from '@/models/FraudAlert';

export async function GET() {
    try {
        await dbConnect();
        // Fetch latest alerts
        const alerts = await FraudAlert.find().sort({ createdAt: -1 }).limit(50).lean();
        return NextResponse.json(alerts);
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
