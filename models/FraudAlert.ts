import mongoose, { Schema, Document } from 'mongoose';
import { IFraudAlert } from '@/types';

export interface FraudAlertDocument extends IFraudAlert, Document { }

const FraudAlertSchema = new Schema<FraudAlertDocument>({
    alertId: { type: String, required: true, unique: true, index: true },
    accountId: { type: String, required: true, index: true },
    triggerRule: { type: String, required: true },
    transactionsRef: [{ type: String }],
    createdAt: { type: Number, required: true, index: true },
}, { timestamps: true });

export default mongoose.models.FraudAlert || mongoose.model<FraudAlertDocument>('FraudAlert', FraudAlertSchema);
