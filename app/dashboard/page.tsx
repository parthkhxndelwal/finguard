"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { AlertTriangle, Activity, Users, ShieldAlert } from "lucide-react"
import { IFraudAlert, ITransaction, RiskLevel } from "@/types"

export default function DashboardOverview() {
    const [alerts, setAlerts] = useState<IFraudAlert[]>([])
    const [latestTxs, setLatestTxs] = useState<ITransaction[]>([])
    const [riskAccounts, setRiskAccounts] = useState<any[]>([])

    const fetchDashboardData = async () => {
        try {
            const [alertsRes, txsRes, accountsRes] = await Promise.all([
                fetch('/api/alerts'),
                fetch('/api/transactions/live'),
                fetch('/api/risk/accounts')
            ])

            if (alertsRes.ok) setAlerts(await alertsRes.json())
            if (txsRes.ok) setLatestTxs(await txsRes.json())
            if (accountsRes.ok) setRiskAccounts(await accountsRes.json())
        } catch (e) {
            console.error(e)
        }
    }

    useEffect(() => {
        fetchDashboardData()
        // Poll every 5 seconds for overview
        const interval = setInterval(fetchDashboardData, 5000)
        return () => clearInterval(interval)
    }, [])

    const fraudAccounts = riskAccounts.filter(a => a.currentRisk === 'FRAUD')
    const highRiskAccounts = riskAccounts.filter(a => a.currentRisk === 'HIGH')

    return (
        <div className="flex flex-col gap-6">
            <div className="grid gap-4 md:grid-cols-2 md:gap-8 lg:grid-cols-4">
                <Card className="bg-red-500/10 border-red-500/20">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium text-red-500">Total Fraud Alerts</CardTitle>
                        <ShieldAlert className="h-4 w-4 text-red-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-red-500">{alerts.length}</div>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Live Transactions</CardTitle>
                        <Activity className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{latestTxs.length} <span className="text-xs text-muted-foreground">recently indexed</span></div>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Monitored Accounts</CardTitle>
                        <Users className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{riskAccounts.length}</div>
                    </CardContent>
                </Card>
                <Card className="bg-orange-500/10 border-orange-500/20">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium text-orange-500">High Risk & Fraud Accts</CardTitle>
                        <AlertTriangle className="h-4 w-4 text-orange-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-orange-500">{highRiskAccounts.length + fraudAccounts.length}</div>
                    </CardContent>
                </Card>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
                <Card className="col-span-4">
                    <CardHeader>
                        <CardTitle>Recent Fraud Alerts</CardTitle>
                        <CardDescription>Latest alerts dispatched by the engine.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            {alerts.slice(0, 5).map((alert, i) => (
                                <div key={i} className="flex items-center gap-4 border-b pb-4 last:border-0 last:pb-0">
                                    <div className="bg-red-100 p-2 rounded-full">
                                        <AlertTriangle className="h-4 w-4 text-red-600" />
                                    </div>
                                    <div className="flex-1 space-y-1">
                                        <p className="text-sm font-medium leading-none">Account: {alert.accountId}</p>
                                        <p className="text-sm text-muted-foreground">Trigger: {alert.triggerRule}</p>
                                    </div>
                                    <div className="text-sm font-medium text-muted-foreground">
                                        {new Date(alert.createdAt).toLocaleTimeString()}
                                    </div>
                                </div>
                            ))}
                            {alerts.length === 0 && (
                                <div className="text-center text-sm text-muted-foreground py-4">No recent fraud alerts. System is clear.</div>
                            )}
                        </div>
                    </CardContent>
                </Card>
                <Card className="col-span-3">
                    <CardHeader>
                        <CardTitle>Recent Transactions</CardTitle>
                        <CardDescription>Live feed of financial events.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2">
                            {latestTxs.map((tx, i) => (
                                <div key={i} className="flex items-center justify-between">
                                    <div>
                                        <p className="text-sm font-medium leading-none">{tx.accountId}</p>
                                        <p className="text-xs text-muted-foreground">{tx.location} • {tx.deviceId}</p>
                                    </div>
                                    <div className={`text-sm font-medium ${tx.transactionType === 'CREDIT' ? 'text-green-500' : ''}`}>
                                        {tx.transactionType === 'CREDIT' ? '+' : '-'}₹{tx.amount.toLocaleString('en-IN')}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}
