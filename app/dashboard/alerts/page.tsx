"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { IFraudAlert } from "@/types"
import { AlertTriangle } from "lucide-react"

export default function FraudAlerts() {
    const [alerts, setAlerts] = useState<IFraudAlert[]>([])

    const fetchAlerts = async () => {
        const res = await fetch('/api/alerts')
        if (res.ok) setAlerts(await res.json())
    }

    useEffect(() => {
        fetchAlerts()
        const interval = setInterval(fetchAlerts, 5000)
        return () => clearInterval(interval)
    }, [])

    return (
        <Card className="border-red-500/20 shadow-red-500/10">
            <CardHeader>
                <div className="flex items-center gap-2">
                    <AlertTriangle className="h-5 w-5 text-red-500" />
                    <CardTitle>Fraud Alerts Log</CardTitle>
                </div>
                <CardDescription>Persisted alerts for accounts flagged as fraudulent.</CardDescription>
            </CardHeader>
            <CardContent>
                <div className="rounded-md border">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Time</TableHead>
                                <TableHead>Account ID</TableHead>
                                <TableHead className="w-[40%]">Trigger Rules</TableHead>
                                <TableHead>Violating TXs</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {alerts.map((alert) => (
                                <TableRow key={alert.alertId}>
                                    <TableCell className="font-mono text-xs">{new Date(alert.createdAt).toLocaleString()}</TableCell>
                                    <TableCell className="font-medium text-red-600">{alert.accountId}</TableCell>
                                    <TableCell className="text-muted-foreground">{alert.triggerRule}</TableCell>
                                    <TableCell>{alert.transactionsRef.length}</TableCell>
                                </TableRow>
                            ))}
                            {alerts.length === 0 && (
                                <TableRow>
                                    <TableCell colSpan={4} className="h-24 text-center text-muted-foreground">
                                        No alerts in the system.
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </div>
            </CardContent>
        </Card>
    )
}
