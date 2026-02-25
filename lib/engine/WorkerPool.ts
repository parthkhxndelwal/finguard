import { memoryStore } from './MemoryStore';
import { RiskScorer } from './RiskScorer';
import { ITransaction, RiskLevel } from '@/types';
import dbConnect from '../mongodb';
import Transaction from '@/models/Transaction';
import Account from '@/models/Account';
import RiskSnapshot from '@/models/RiskSnapshot';
import FraudAlert from '@/models/FraudAlert';
import fs from 'fs';
import path from 'path';

class WorkerPool {
    // Simulating Thread-Safe Queues (ConcurrentLinkedQueue counterpart)
    private ingestionQueue: ITransaction[] = [];
    private analysisQueue: ITransaction[] = [];
    private dispatchQueue: any[] = [];

    public lastProcessedStats: Map<string, { risk: RiskLevel, triggeredRules: string[] }> = new Map();

    constructor() {
        // Start the 3 concurrent logical threads
        this.runIngestionThread();
        this.runAnalysisThread();
        this.runDispatchThread();
    }

    public ingestTransaction(tx: ITransaction) {
        this.ingestionQueue.push(tx);
    }

    // Thread 1 -> Transaction Ingestion (Stores to DB, forwards to Analysis)
    private async runIngestionThread() {
        while (true) {
            if (this.ingestionQueue.length > 0) {
                const batch = this.ingestionQueue.splice(0, 50); // pop from queue

                try {
                    await dbConnect();
                    // Store transactions dynamically
                    await Transaction.insertMany(batch.map(tx => ({ ...tx })));

                    // Forward to Analysis Thread
                    this.analysisQueue.push(...batch);
                } catch (err) {
                    console.error('Ingestion Thread Error:', err);
                }
            } else {
                // Sleep to avoid CPU spin lock
                await new Promise(res => setTimeout(res, 100));
            }
        }
    }

    // Thread 2 -> Fraud Analyzer (Processes Rolling Window and Rules)
    private async runAnalysisThread() {
        while (true) {
            if (this.analysisQueue.length > 0) {
                const batch = this.analysisQueue.splice(0, 50);

                try {
                    await dbConnect();
                    const accountIdsToAnalyze = new Set<string>();

                    for (const tx of batch) {
                        memoryStore.addTransaction(tx);
                        accountIdsToAnalyze.add(tx.accountId);
                    }

                    const currentTime = Date.now();
                    const accountsToUpdate = [];

                    for (const accountId of accountIdsToAnalyze) {
                        const stats = memoryStore.getAccountStats(accountId, currentTime);
                        const { level, score, triggeredRules } = RiskScorer.evaluateRisk(stats);

                        this.lastProcessedStats.set(accountId, { risk: level, triggeredRules });
                        accountsToUpdate.push({ accountId, currentRisk: level, lastUpdated: currentTime });

                        await RiskSnapshot.create({ accountId, riskLevel: level, score, timestamp: currentTime });

                        // If Alert condition met, send to Dispatch Thread (Thread 3)
                        if (level === 'FRAUD' || level === 'HIGH') {
                            const txHashes = stats.recentTransactions.map((t: ITransaction) => t.transactionId);
                            this.dispatchQueue.push({
                                alertId: `alert_${accountId}_${currentTime}`,
                                accountId,
                                riskLevel: level,
                                triggerRule: triggeredRules.join(', '),
                                transactionsRef: txHashes,
                                createdAt: currentTime
                            });
                        }
                    }

                    if (accountsToUpdate.length > 0) {
                        const bulkOps = accountsToUpdate.map(acc => ({
                            updateOne: { filter: { accountId: acc.accountId }, update: { $set: acc }, upsert: true }
                        }));
                        await Account.bulkWrite(bulkOps);
                    }
                } catch (err) {
                    console.error('Analysis Thread Error:', err);
                }
            } else {
                await new Promise(res => setTimeout(res, 100));
            }
        }
    }

    // Thread 3 -> Alert Dispatcher (Writes to DB, Console, and File)
    private async runDispatchThread() {
        while (true) {
            if (this.dispatchQueue.length > 0) {
                const batch = this.dispatchQueue.splice(0, 50);

                try {
                    await dbConnect();

                    const fraudAlerts = batch.filter(a => a.riskLevel === 'FRAUD');
                    if (fraudAlerts.length > 0) {
                        await FraudAlert.insertMany(fraudAlerts, { ordered: false }).catch(() => { });
                    }

                    // Process Print structured alert & File Writing
                    for (const alert of batch) {
                        if (alert.riskLevel === 'HIGH') {
                            // High Risk -> Print structured alert
                            console.log(`[HIGH RISK ALERT] Account: ${alert.accountId} | Rules Triggered: ${alert.triggerRule} | TxCount: ${alert.transactionsRef.length}`);
                        } else if (alert.riskLevel === 'FRAUD') {
                            // Fraud Alert -> Write to fraud_alert.txt
                            const logLine = `[${new Date(alert.createdAt).toISOString()}] FRAUD ALERT - Account: ${alert.accountId}, Rules: ${alert.triggerRule}, Details: ${alert.transactionsRef.length} anomalous transactions detected.\n`;
                            const filePath = path.join(process.cwd(), 'fraud_alert.txt');
                            fs.appendFileSync(filePath, logLine);
                        }
                    }
                } catch (err) {
                    console.error('Dispatch Thread Error:', err);
                }
            } else {
                await new Promise(res => setTimeout(res, 100));
            }
        }
    }
}

// Global singleton
export const workerPool = (global as any).workerPool || new WorkerPool();
if (process.env.NODE_ENV !== 'production') {
    (global as any).workerPool = workerPool;
}
