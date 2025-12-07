"use client"

import type { CEGAEngine } from "@/lib/cega-engine"

interface SelectionVisualizerProps {
  engine: CEGAEngine
}

export default function SelectionVisualizer({ engine }: SelectionVisualizerProps) {
  const selection = engine.getLastSelection()
  const population = engine.getPopulation()

  if (!selection) {
    return (
      <div className="text-slate-400 text-center py-8">Run at least one generation to see selection visualization</div>
    )
  }

  const { parent1, parent2, lfrValues } = selection
  const sorted = [...population].sort((a, b) => (lfrValues.get(b.genId) || 0) - (lfrValues.get(a.genId) || 0))

  return (
    <div className="space-y-6">
      {/* LFR Explanation */}
      <div className="bg-blue-900/20 border border-blue-700 rounded-lg p-4">
        <h4 className="font-bold text-blue-300 mb-2">Linear Fitness Ranking (LFR) </h4>
        <p className="text-sm text-blue-200 mb-3">Formula: LFR(i) = Fmax - (Fmax - Fmin) × (i-1)/(N-1)</p>
        <p className="text-sm text-blue-200">
          LFR memberikan nilai fitness berdasarkan urutan makespan. Sampel dengan makespan terkecil mendapat LFR
          tertinggi, meningkatkan probabilitas untuk dipilih sebagai parent.
        </p>
      </div>

      {/* Parent Selection */}
      <div className="grid grid-cols-2 gap-4">
        {/* Parent 1 - Elite */}
        <div className="bg-amber-900/30 border-2 border-amber-600 rounded-lg p-4">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-sm font-semibold text-amber-300">PARENT 1 (Elite)</span>
            <span className="px-2 py-0.5 bg-amber-500/30 text-amber-200 text-xs rounded font-mono">Top 1</span>
          </div>
          <div className="font-mono text-sm text-amber-100 mb-2 break-words">{parent1.jobSequence.join(" → ")}</div>
          <div className="space-y-1 text-xs">
            <div className="flex justify-between">
              <span className="text-amber-300">Makespan:</span>
              <span className="font-bold text-amber-100">{parent1.makespan.toFixed(2)}s</span>
            </div>
            <div className="flex justify-between">
              <span className="text-amber-300">Fitness:</span>
              <span className="font-bold text-amber-100">{parent1.fitness.toFixed(6)}</span>
            </div>
          </div>
        </div>

        {/* Parent 2 - Roulette Wheel */}
        <div className="bg-purple-900/30 border-2 border-purple-600 rounded-lg p-4">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-sm font-semibold text-purple-300">PARENT 2 (Roulette)</span>
            <span className="px-2 py-0.5 bg-purple-500/30 text-purple-200 text-xs rounded font-mono">Dipilih</span>
          </div>
          <div className="font-mono text-sm text-purple-100 mb-2 break-words">{parent2.jobSequence.join(" → ")}</div>
          <div className="space-y-1 text-xs">
            <div className="flex justify-between">
              <span className="text-purple-300">Makespan:</span>
              <span className="font-bold text-purple-100">{parent2.makespan.toFixed(2)}s</span>
            </div>
            <div className="flex justify-between">
              <span className="text-purple-300">LFR Value:</span>
              <span className="font-bold text-purple-100">{(lfrValues.get(parent2.genId) || 0).toFixed(4)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* LFR Distribution */}
      <div className="bg-slate-700/40 border border-slate-600 rounded-lg p-4">
        <h4 className="text-sm font-bold text-slate-300 mb-3">Distribusi LFR di Populasi</h4>
        <div className="space-y-2">
          {sorted.slice(0, 6).map((ind, idx) => (
            <div key={ind.genId} className="flex items-center gap-3">
              <span className="text-xs text-slate-400 w-8">X{idx + 1}</span>
              <div className="flex-1 bg-slate-600 rounded h-5 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-blue-500 to-cyan-400 transition-all"
                  style={{
                    width: `${((lfrValues.get(ind.genId) || 0) / Math.max(...Array.from(lfrValues.values()))) * 100}%`,
                  }}
                />
              </div>
              <span className="text-xs text-slate-300 font-mono w-16 text-right">
                {(lfrValues.get(ind.genId) || 0).toFixed(4)}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Selection Process */}
      <div className="bg-green-900/20 border border-green-700 rounded-lg p-4">
        <h5 className="font-bold text-green-300 mb-2">Alur Seleksi CEGA</h5>
        <ol className="text-sm text-green-200 space-y-1 list-decimal list-inside">
          <li>Hitung LFR untuk semua individu dalam populasi</li>
          <li>Pilih sampel elit (top ρ×N sampel dengan makespan terkecil)</li>
          <li>Parent 1 = sampel elit terbaik (makespan minimum)</li>
          <li>Parent 2 = dipilih via roulette wheel berdasarkan LFR</li>
          <li>Dua parent siap untuk crossover</li>
        </ol>
      </div>
    </div>
  )
}
