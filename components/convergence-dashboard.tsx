"use client"

import { Card } from "@/components/ui/card"
import type { PopulationStats } from "@/lib/cega-types"

interface ConvergenceDashboardProps {
  stats: PopulationStats[]
}

export default function ConvergenceDashboard({ stats }: ConvergenceDashboardProps) {
  if (stats.length === 0) {
    return (
      <Card className="bg-slate-800 border-slate-700 p-6">
        <h2 className="text-2xl font-bold text-slate-50 mb-4">Solusi Elite Terbaik</h2>
        <div className="text-slate-400 text-center py-8">Jalankan simulasi untuk menampilkan solusi elite terbaik</div>
      </Card>
    )
  }

  const latest = stats[stats.length - 1]

  return (
    <Card className="bg-slate-800 border-slate-700 p-6">
      <h2 className="text-2xl font-bold text-slate-50 mb-6">Solusi Elite Terbaik</h2>
      {/* Elite Solution */}
      {latest.eliteJobSequence && (
        <div className="bg-amber-900/20 border border-amber-700 rounded-lg p-4">
          <h3 className="text-sm font-bold text-amber-300 mb-2">Solusi Elite Terbaik</h3>
          <div className="font-mono text-sm text-amber-100 break-words">{latest.eliteJobSequence.join(" → ")}</div>
          <div className="text-xs text-amber-400 mt-2">Makespan: {latest.bestMakespan.toFixed(2)}s</div>
        </div>
      )}
    </Card>
  )
}
