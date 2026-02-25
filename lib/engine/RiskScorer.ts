import { RiskLevel, SlidingWindowStats } from '@/types';

export interface RuleResult {
    triggered: boolean;
    ruleName: string;
}

export class RiskScorer {
    public static evaluateRisk(stats: SlidingWindowStats): { level: RiskLevel; score: number; triggeredRules: string[] } {
        const rules: RuleResult[] = [
            {
                ruleName: 'LARGE_TX_COUNT',
                triggered: stats.largeTransactions > 3,
            },
            {
                ruleName: 'MULTIPLE_CITIES',
                triggered: stats.uniqueCities.size > 1,
            },
            {
                ruleName: 'MULTIPLE_DEVICES',
                triggered: stats.uniqueDevices.size > 5,
            },
            {
                ruleName: 'HIGH_SPEND_VOLUME',
                triggered: stats.totalSpent > 200000,
            }
        ];

        const triggeredRules = rules.filter(r => r.triggered).map(r => r.ruleName);
        const score = triggeredRules.length * 25; // Max 100 possible

        let level: RiskLevel = 'LOW';
        if (score === 25) level = 'FRAUD';
        else if (score === 50) level = 'FRAUD';
        else if (score >= 75) level = 'FRAUD';

        return { level, score, triggeredRules };
    }
}
