"use client"

import { Card } from "@/components/ui/card"
import type { Individual } from "@/lib/cega-types"

interface PopulationDisplayProps {
  population: Individual[]
}

export default function PopulationDisplay({ population }: PopulationDisplayProps) {
  const sorted = [...population].sort((a, b) => b.fitness - a.fitness)

  return (
    <Card className="bg-slate-800 border-slate-700 p-6">
      <h2 className="text-2xl font-bold text-slate-50 mb-4">Population ({population.length} individuals)</h2>

      <div className="space-y-2 max-h-96 overflow-y-auto">
        {sorted.map((ind, idx) => (
          <div
            key={ind.genId}
            className={`p-4 rounded-lg border-2 transition-all ${
              ind.isElite ? "bg-amber-900/40 border-amber-500" : "bg-slate-700/50 border-slate-600"
            } hover:border-blue-400`}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-sm font-semibold text-slate-300">X{idx + 1}</span>
                  {ind.isElite && (
                    <span className="px-2 py-0.5 bg-amber-500/20 text-amber-300 text-xs rounded font-semibold">
                      ELITE
                    </span>
                  )}
                </div>
                <p className="text-slate-200 font-mono text-sm mb-2">{ind.jobSequence.join(" → ")}</p>
              </div>
              <div className="text-right whitespace-nowrap">
                <div className="text-2xl font-bold text-cyan-400">{ind.makespan.toFixed(2)}</div>
                <p className="text-xs text-slate-400">seconds</p>
              </div>
            </div>

            {/* Progress bar for fitness */}
            <div className="mt-2 bg-slate-600 rounded h-2 overflow-hidden">
              <div
                className="bg-gradient-to-r from-blue-500 to-cyan-400 h-full"
                style={{ width: `${Math.min(100, (ind.fitness / sorted[0].fitness) * 100)}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </Card>
  )
}
