import { NextResponse } from 'next/server';
import { simulator } from '@/lib/engine/Simulator';

export async function POST() {
    await simulator.stop();
    return NextResponse.json({ success: true, status: simulator.getStatus() });
}
