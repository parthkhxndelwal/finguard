"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ITransaction } from "@/types"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

export default function TransactionsFeed() {
    const [transactions, setTransactions] = useState<ITransaction[]>([])

    const fetchTxs = async () => {
        const res = await fetch('/api/transactions/live')
        if (res.ok) setTransactions(await res.json())
    }

    useEffect(() => {
        fetchTxs()
        const interval = setInterval(fetchTxs, 1000) // Poll faster for live feed feel
        return () => clearInterval(interval)
    }, [])

    return (
        <Card>
            <CardHeader>
                <CardTitle>Live Transactions</CardTitle>
                <CardDescription>Real-time feed of all incoming financial transactions.</CardDescription>
            </CardHeader>
            <CardContent>
                <div className="rounded-md border">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Time</TableHead>
                                <TableHead>Account ID</TableHead>
                                <TableHead>Type</TableHead>
                                <TableHead>Amount</TableHead>
                                <TableHead>Location</TableHead>
                                <TableHead>Device</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {transactions.map((tx) => (
                                <TableRow key={tx.transactionId}>
                                    <TableCell className="font-mono text-xs">{new Date(tx.timestamp).toLocaleTimeString()}</TableCell>
                                    <TableCell className="font-medium">{tx.accountId}</TableCell>
                                    <TableCell>
                                        <span className={`px-2 py-1 rounded text-xs font-semibold ${tx.transactionType === 'CREDIT' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                                            {tx.transactionType}
                                        </span>
                                    </TableCell>
                                    <TableCell>₹{tx.amount.toLocaleString('en-IN')}</TableCell>
                                    <TableCell>{tx.location}</TableCell>
                                    <TableCell>{tx.deviceId}</TableCell>
                                </TableRow>
                            ))}
                            {transactions.length === 0 && (
                                <TableRow>
                                    <TableCell colSpan={6} className="h-24 text-center">
                                        No transactions yet. Start the simulation.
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
