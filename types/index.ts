export type RiskLevel = 'LOW' | 'MEDIUM' | 'HIGH' | 'FRAUD';
export type TransactionType = 'DEBIT' | 'CREDIT';

export interface ITransaction {
  transactionId: string;
  accountId: string;
  timestamp: number;
  transactionType: TransactionType;
  amount: number;
  location: string;
  deviceId: string;
}

export interface IAccount {
  accountId: string;
  currentRisk: RiskLevel;
  lastUpdated: number;
}

export interface IRiskSnapshot {
  accountId: string;
  riskLevel: RiskLevel;
  score: number;
  timestamp: number;
}

export interface IFraudAlert {
  alertId: string;
  accountId: string;
  triggerRule: string;
  transactionsRef: string[]; // transactionIds that triggered it
  createdAt: number;
}

export interface ISimulationLog {
  action: 'start' | 'stop' | 'config_update' | 'fraud_injection';
  details: string;
  timestamp: number;
}

// In-Memory specific types
export interface SlidingWindowStats {
  totalSpent: number;
  uniqueCities: Set<string>;
  uniqueDevices: Set<string>;
  largeTransactions: number; // > ₹50,000
}
