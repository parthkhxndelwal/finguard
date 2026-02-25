import { NextResponse } from 'next/server';
import { simulator } from '@/lib/engine/Simulator';

export async function GET() {
    return NextResponse.json(simulator.getStatus());
}

export async function POST(request: Request) {
    const { tps, fraudInjectionEnabled } = await request.json();
    await simulator.updateConfig(tps, fraudInjectionEnabled);
    return NextResponse.json({ success: true, status: simulator.getStatus() });
}
