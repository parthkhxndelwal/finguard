import mongoose, { Schema, Document } from 'mongoose';
import { IAccount, RiskLevel } from '@/types';

export interface AccountDocument extends IAccount, Document { }

const AccountSchema = new Schema<AccountDocument>({
    accountId: { type: String, required: true, unique: true, index: true },
    currentRisk: { type: String, enum: ['LOW', 'MEDIUM', 'HIGH', 'FRAUD'], default: 'LOW' },
    lastUpdated: { type: Number, required: true, default: Date.now },
}, { timestamps: true });

export default mongoose.models.Account || mongoose.model<AccountDocument>('Account', AccountSchema);
