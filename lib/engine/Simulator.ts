import { workerPool } from './WorkerPool';
import { ITransaction, TransactionType } from '@/types';
import dbConnect from '../mongodb';
import SimulationLog from '@/models/SimulationLog';

class Simulator {
    private timer: NodeJS.Timeout | null = null;
    private isRunning = false;
    private tps = 10; // Transactions per second (default)
    private fraudInjectionEnabled = false;

    private cities = ['Mumbai', 'Delhi', 'Bangalore', 'Chennai', 'Kolkata', 'Hyderabad'];
    private devices = ['device_A', 'device_B', 'device_C', 'device_D', 'device_E', 'device_F'];
    private accounts = Array.from({ length: 100 }, (_, i) => `acc_${i}`); // 100 base accounts

    public async start() {
        if (this.isRunning) return;
        this.isRunning = true;

        await dbConnect();
        await SimulationLog.create({ action: 'start', timestamp: Date.now() });

        this.timer = setInterval(() => {
            this.generateBatch();
        }, 1000); // Generate a batch every second, batch size = tps
    }

    public async stop() {
        if (!this.isRunning) return;
        this.isRunning = false;
        if (this.timer) {
            clearInterval(this.timer);
            this.timer = null;
        }
        await dbConnect();
        await SimulationLog.create({ action: 'stop', timestamp: Date.now() });
    }

    public async updateConfig(tps: number, fraudInjectionEnabled: boolean) {
        this.tps = tps;
        this.fraudInjectionEnabled = fraudInjectionEnabled;
        await dbConnect();
        await SimulationLog.create({
            action: 'config_update',
            details: `tps=${tps}, fraud=${fraudInjectionEnabled}`,
            timestamp: Date.now()
        });
    }

    public getStatus() {
        return {
            isRunning: this.isRunning,
            tps: this.tps,
            fraudInjectionEnabled: this.fraudInjectionEnabled
        };
    }

    private generateBatch() {
        const txs: ITransaction[] = [];
        const now = Date.now();

        for (let i = 0; i < this.tps; i++) {
            // Random account
            const accountId = this.accounts[Math.floor(Math.random() * this.accounts.length)];

            // Baseline normal tx
            let amount = Math.floor(Math.random() * 5000) + 10;
            let location = this.cities[0]; // Base location
            let deviceId = this.devices[0]; // Base device
            let transactionType: TransactionType = Math.random() > 0.8 ? 'CREDIT' : 'DEBIT'; // mostly debit

            // Inject Fraud if enabled (e.g., 5% chance of a fraudulent pattern)
            if (this.fraudInjectionEnabled && Math.random() < 0.05) {
                const pattern = Math.floor(Math.random() * 4);
                if (pattern === 0) amount = 60000; // Trigger large tx
                if (pattern === 1) location = this.cities[Math.floor(Math.random() * this.cities.length)]; // Trigger multiple locations
                if (pattern === 2) deviceId = this.devices[Math.floor(Math.random() * this.devices.length)]; // Trigger multiple devices
                if (pattern === 3) amount = 250000; // Trigger high volume
                transactionType = 'DEBIT'; // Fraud is usually debit
            }

            const tx: ITransaction = {
                transactionId: `tx_${Math.random().toString(36).substr(2, 9)}_${now}`,
                accountId,
                timestamp: now + i, // slight timestamp variance for sort stability
                transactionType,
                amount,
                location,
                deviceId
            };
            txs.push(tx);
        }

        // Ingest the batch
        txs.forEach(tx => workerPool.ingestTransaction(tx));
    }
}

export const simulator = (global as any).simulator || new Simulator();
if (process.env.NODE_ENV !== 'production') {
    (global as any).simulator = simulator;
}
