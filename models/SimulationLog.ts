import mongoose, { Schema, Document } from 'mongoose';
import { ISimulationLog } from '@/types';

export interface SimulationLogDocument extends ISimulationLog, Document { }

const SimulationLogSchema = new Schema<SimulationLogDocument>({
    action: { type: String, enum: ['start', 'stop', 'config_update', 'fraud_injection'], required: true },
    details: { type: String },
    timestamp: { type: Number, required: true, index: true },
}, { timestamps: true });

export default mongoose.models.SimulationLog || mongoose.model<SimulationLogDocument>('SimulationLog', SimulationLogSchema);
