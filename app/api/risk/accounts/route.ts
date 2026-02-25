import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Account from '@/models/Account';

export async function GET() {
    try {
        await dbConnect();
        // Return all accounts and their risk statuses
        const accounts = await Account.find().lean();
        return NextResponse.json(accounts);
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
