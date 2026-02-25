import mongoose, { Schema, Document } from 'mongoose';
import { ITransaction, TransactionType } from '@/types';

export interface TransactionDocument extends Omit<ITransaction, 'timestamp'>, Document {
    timestamp: number;
}

const TransactionSchema = new Schema<TransactionDocument>({
    transactionId: { type: String, required: true, unique: true, index: true },
    accountId: { type: String, required: true, index: true },
    timestamp: { type: Number, required: true },
    transactionType: { type: String, enum: ['DEBIT', 'CREDIT'], required: true },
    amount: { type: Number, required: true },
    location: { type: String, required: true },
    deviceId: { type: String, required: true },
}, { timestamps: true });

export default mongoose.models.Transaction || mongoose.model<TransactionDocument>('Transaction', TransactionSchema);
