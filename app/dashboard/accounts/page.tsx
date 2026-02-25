"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { RiskLevel } from "@/types"

export default function RiskAccounts() {
    const [accounts, setAccounts] = useState<any[]>([])

    const fetchAccounts = async () => {
        const res = await fetch('/api/risk/accounts')
        if (res.ok) setAccounts(await res.json())
    }

    useEffect(() => {
        fetchAccounts()
        const interval = setInterval(fetchAccounts, 5000)
        return () => clearInterval(interval)
    }, [])

    const getRiskBadge = (risk: RiskLevel) => {
        switch (risk) {
            case 'LOW': return <Badge variant="outline" className="text-green-600 border-green-600 bg-green-50">LOW</Badge>
            case 'MEDIUM': return <Badge variant="outline" className="text-yellow-600 border-yellow-600 bg-yellow-50">MEDIUM</Badge>
            case 'HIGH': return <Badge variant="outline" className="text-orange-600 border-orange-600 bg-orange-50">HIGH</Badge>
            case 'FRAUD': return <Badge variant="destructive">FRAUD</Badge>
        }
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle>Monitored Accounts</CardTitle>
                <CardDescription>Risk levels computed over the rolling 10-minute window.</CardDescription>
            </CardHeader>
            <CardContent>
                <div className="rounded-md border">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Account ID</TableHead>
                                <TableHead>Risk Level</TableHead>
                                <TableHead>Last Updated</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {accounts.sort((a, b) => {
                                // Sort by risk descending
                                const riskVal = { 'FRAUD': 4, 'HIGH': 3, 'MEDIUM': 2, 'LOW': 1 }
                                return (riskVal[b.currentRisk as RiskLevel] || 0) - (riskVal[a.currentRisk as RiskLevel] || 0)
                            }).map((acc) => (
                                <TableRow key={acc.accountId}>
                                    <TableCell className="font-medium">{acc.accountId}</TableCell>
                                    <TableCell>{getRiskBadge(acc.currentRisk)}</TableCell>
                                    <TableCell>{new Date(acc.lastUpdated).toLocaleString()}</TableCell>
                                </TableRow>
                            ))}
                            {accounts.length === 0 && (
                                <TableRow>
                                    <TableCell colSpan={3} className="h-24 text-center">
                                        No accounts tracked yet.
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
