"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Slider } from "@/components/ui/slider"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { Play, Square } from "lucide-react"

export default function SimulationConfig() {
    const [status, setStatus] = useState({ isRunning: false, tps: 10, fraudInjectionEnabled: false })
    const [loading, setLoading] = useState(false)

    const fetchStatus = async () => {
        const res = await fetch('/api/simulation/config')
        if (res.ok) setStatus(await res.json())
    }

    useEffect(() => {
        fetchStatus()
        const interval = setInterval(fetchStatus, 3000)
        return () => clearInterval(interval)
    }, [])

    const startSim = async () => {
        setLoading(true)
        await fetch('/api/simulation/start', { method: 'POST' })
        await fetchStatus()
        setLoading(false)
    }

    const stopSim = async () => {
        setLoading(true)
        await fetch('/api/simulation/stop', { method: 'POST' })
        await fetchStatus()
        setLoading(false)
    }

    const updateConfig = async (tps: number, fraudInjectionEnabled: boolean) => {
        await fetch('/api/simulation/config', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ tps, fraudInjectionEnabled })
        })
        fetchStatus()
    }

    return (
        <div className="flex flex-col gap-6">
            <Card>
                <CardHeader>
                    <CardTitle>Simulation Engine</CardTitle>
                    <CardDescription>
                        Control the real-time transaction generator. Simulate high loads and inject fraud patterns.
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-8">
                    <div className="flex items-center justify-between p-4 border rounded-lg bg-muted/50">
                        <div>
                            <p className="font-medium text-lg">Engine Status</p>
                            <p className="text-sm text-muted-foreground">
                                {status.isRunning ? 'Active and generating transactions' : 'Idle'}
                            </p>
                        </div>
                        {status.isRunning ? (
                            <Button variant="destructive" onClick={stopSim} disabled={loading} className="gap-2">
                                <Square className="h-4 w-4" /> Stop Simulation
                            </Button>
                        ) : (
                            <Button variant="default" onClick={startSim} disabled={loading} className="gap-2">
                                <Play className="h-4 w-4" /> Start Simulation
                            </Button>
                        )}
                    </div>

                    <div className="space-y-4">
                        <div className="flex items-center justify-between">
                            <Label className="text-base">Transactions Per Second (TPS)</Label>
                            <span className="font-mono bg-muted px-2 py-1 rounded text-sm">{status.tps} TPS</span>
                        </div>
                        <Slider
                            value={[status.tps]}
                            min={1}
                            max={50}
                            step={1}
                            onValueChange={(val) => updateConfig(val[0], status.fraudInjectionEnabled)}
                            disabled={loading || status.isRunning}
                            className="py-4"
                        />
                        <p className="text-sm text-muted-foreground">Adjusting TPS requires the simulation to be stopped.</p>
                    </div>

                    <div className="flex items-center justify-between p-4 border rounded-lg">
                        <div className="space-y-0.5">
                            <Label className="text-base">Fraud Pattern Injection</Label>
                            <p className="text-sm text-muted-foreground">
                                Randomly inject large transactions, cross-city events, and high velocity device usage.
                            </p>
                        </div>
                        <Switch
                            checked={status.fraudInjectionEnabled}
                            onCheckedChange={(checked) => updateConfig(status.tps, checked)}
                        />
                    </div>
                </CardContent>
            </Card>
        </div>
    )
}
