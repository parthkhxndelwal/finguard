import { SlidingWindowStats, ITransaction, RiskLevel } from '@/types';

// Constants
export const WINDOW_SIZE_MS = 10 * 60 * 1000; // 10 minutes
export const CITY_WINDOW_MS = 5 * 60 * 1000; // 5 minutes

export class MemoryStore {
    // Equivalent of Java's ConcurrentHashMap<String, Deque<ITransaction>>
    // accountId -> array (Queue/Deque) of recent transactions sorted by time
    private accounts: Map<string, ITransaction[]> = new Map();

    public addTransaction(tx: ITransaction) {
        if (!this.accounts.has(tx.accountId)) {
            this.accounts.set(tx.accountId, []); // Initializes a Queue logic array
        }
        const txs = this.accounts.get(tx.accountId)!;

        // Pushing to the back of the Deque/Queue
        txs.push(tx);
        // Sort just in case out of order arrival (rare in sim, but possible)
        txs.sort((a, b) => a.timestamp - b.timestamp);

        // Evict expired immediately on add to maintain memory optimization
        this.evictExpired(tx.accountId, Date.now());
    }

    public evictExpired(accountId: string, currentTime: number) {
        const txs = this.accounts.get(accountId);
        if (!txs) return;

        const cutoff = currentTime - WINDOW_SIZE_MS;

        // Simulating Deque.poll() / Queue.shift() until we clear expired transactions
        // Avoid brute-force rescans by strictly shifting from the front
        while (txs.length > 0 && txs[0].timestamp < cutoff) {
            txs.shift(); // Remove from front
        }

        // Cleanup empty Queues to prevent memory leaks in the HashMap
        if (txs.length === 0) {
            this.accounts.delete(accountId);
        }
    }

    public getAccountStats(accountId: string, currentTime: number): SlidingWindowStats & { recentTransactions: ITransaction[] } {
        this.evictExpired(accountId, currentTime);
        const txs = this.accounts.get(accountId) || [];

        let totalSpent = 0;

        // Using Set (equivalent to Java's HashSet) for unique checks
        const uniqueCities = new Set<string>();
        const uniqueDevices = new Set<string>();
        let largeTransactions = 0;

        const cityCutoff = currentTime - CITY_WINDOW_MS;

        for (const tx of txs) {
            if (tx.transactionType === 'DEBIT') {
                totalSpent += tx.amount;
                if (tx.amount > 50000) {
                    largeTransactions++;
                }
            }
            if (tx.timestamp >= cityCutoff) {
                uniqueCities.add(tx.location);
            }
            uniqueDevices.add(tx.deviceId);
        }

        return {
            totalSpent,
            uniqueCities,
            uniqueDevices,
            largeTransactions,
            recentTransactions: txs
        };
    }
}

export const memoryStore = (global as any).memoryStore || new MemoryStore();
if (process.env.NODE_ENV !== 'production') {
    (global as any).memoryStore = memoryStore;
}
