import mongoose, { Schema, Document } from 'mongoose';
import { IRiskSnapshot, RiskLevel } from '@/types';

export interface RiskSnapshotDocument extends IRiskSnapshot, Document { }

const RiskSnapshotSchema = new Schema<RiskSnapshotDocument>({
    accountId: { type: String, required: true, index: true },
    riskLevel: { type: String, enum: ['LOW', 'MEDIUM', 'HIGH', 'FRAUD'], required: true },
    score: { type: Number, required: true },
    timestamp: { type: Number, required: true, index: true },
}, { timestamps: true });

export default mongoose.models.RiskSnapshot || mongoose.model<RiskSnapshotDocument>('RiskSnapshot', RiskSnapshotSchema);
