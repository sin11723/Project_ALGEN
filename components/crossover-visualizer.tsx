"use client"

import type { CEGAEngine } from "@/lib/cega-engine"

interface CrossoverVisualizerProps {
  engine: CEGAEngine
}

export default function CrossoverVisualizer({ engine }: CrossoverVisualizerProps) {
  const crossover = engine.getLastCrossover()

  if (!crossover) {
    return (
      <div className="text-slate-400 text-center py-8">Run at least one generation to see crossover visualization</div>
    )
  }

  const { offspring1, offspring2, crossoverPoints } = crossover
  const [p1, p2] = crossoverPoints

  return (
    <div className="space-y-6">
      {/* 2-Point Crossover Explanation */}
      <div className="bg-purple-900/20 border border-purple-700 rounded-lg p-4">
        <h4 className="font-bold text-purple-300 mb-2">2-Point Order Crossover - Langkah 11</h4>
        <p className="text-sm text-purple-200 mb-3">
          Metode crossover yang digunakan untuk permutation-based problems seperti Flow Shop Scheduling.
        </p>
        <p className="text-sm text-purple-200">
          Dua titik potong dipilih secara random, gen antara titik dari parent 1 dipertahankan, sisanya diambil dari
          parent 2 dengan tetap menjaga urutan pekerjaan yang valid.
        </p>
      </div>

      {/* Parent 1 */}
      <div className="bg-blue-900/30 border border-blue-700 rounded-lg p-4">
        <div className="text-sm font-semibold text-blue-300 mb-3">Parent 1 (Elite Sample)</div>
        <div className="flex flex-wrap gap-1">
          {offspring1.jobSequence.map((job, idx) => (
            <div
              key={idx}
              className={`px-3 py-2 rounded font-mono font-bold text-sm transition-all ${
                idx >= p1 && idx <= p2 ? "bg-blue-500 text-white scale-110" : "bg-blue-900/40 text-blue-300"
              }`}
            >
              {job}
            </div>
          ))}
        </div>
        <p className="text-xs text-blue-400 mt-2">
          Region biru (posisi {p1}-{p2}) dipertahankan ke offspring
        </p>
      </div>

      {/* Crossover Points */}
      <div className="flex items-center justify-center gap-4 py-2">
        <div className="flex-1 h-1 bg-slate-600"></div>
        <div className="bg-slate-700 text-slate-200 px-4 py-2 rounded font-mono text-sm">
          Titik Potong: {p1} - {p2}
        </div>
        <div className="flex-1 h-1 bg-slate-600"></div>
      </div>

      {/* Parent 2 */}
      <div className="bg-purple-900/30 border border-purple-700 rounded-lg p-4">
        <div className="text-sm font-semibold text-purple-300 mb-3">Parent 2 (Roulette Selection)</div>
        <div className="flex flex-wrap gap-1">
          {offspring1.jobSequence.map((job, idx) => (
            <div
              key={idx}
              className={`px-3 py-2 rounded font-mono font-bold text-sm ${
                idx >= p1 && idx <= p2 ? "bg-purple-900/40 text-purple-400" : "bg-purple-500 text-white scale-105"
              }`}
            >
              {job}
            </div>
          ))}
        </div>
        <p className="text-xs text-purple-400 mt-2">Region ungu dilengkapi dari parent 2 dengan urutan valid</p>
      </div>

      {/* Arrow Down */}
      <div className="flex justify-center text-3xl text-cyan-400 font-bold">↓</div>

      {/* Offspring 1 */}
      <div className="bg-cyan-900/30 border-2 border-cyan-600 rounded-lg p-4">
        <div className="text-sm font-semibold text-cyan-300 mb-3">Offspring 1</div>
        <div className="font-mono text-lg font-bold text-cyan-100 mb-2">{offspring1.jobSequence.join(" → ")}</div>
        <div className="grid grid-cols-2 gap-2 text-xs">
          <div className="bg-slate-700/50 p-2 rounded">
            <span className="text-slate-400">Makespan:</span>
            <span className="text-cyan-300 font-bold ml-2">{offspring1.makespan.toFixed(2)}s</span>
          </div>
          <div className="bg-slate-700/50 p-2 rounded">
            <span className="text-slate-400">Fitness:</span>
            <span className="text-cyan-300 font-bold ml-2">{offspring1.fitness.toFixed(6)}</span>
          </div>
        </div>
      </div>

      {/* Offspring 2 */}
      <div className="bg-green-900/30 border-2 border-green-600 rounded-lg p-4">
        <div className="text-sm font-semibold text-green-300 mb-3">Offspring 2</div>
        <div className="font-mono text-lg font-bold text-green-100 mb-2">{offspring2.jobSequence.join(" → ")}</div>
        <div className="grid grid-cols-2 gap-2 text-xs">
          <div className="bg-slate-700/50 p-2 rounded">
            <span className="text-slate-400">Makespan:</span>
            <span className="text-green-300 font-bold ml-2">{offspring2.makespan.toFixed(2)}s</span>
          </div>
          <div className="bg-slate-700/50 p-2 rounded">
            <span className="text-slate-400">Fitness:</span>
            <span className="text-green-300 font-bold ml-2">{offspring2.fitness.toFixed(6)}</span>
          </div>
        </div>
      </div>

      {/* Crossover Process */}
      <div className="bg-amber-900/20 border border-amber-700 rounded-lg p-4">
        <h5 className="font-bold text-amber-300 mb-2">Alur 2-Point Order Crossover</h5>
        <ol className="text-sm text-amber-200 space-y-1 list-decimal list-inside">
          <li>
            Pilih 2 titik potong random (p1={p1}, p2={p2})
          </li>
          <li>Salin gen antara p1-p2 dari parent 1 ke offspring</li>
          <li>Isi posisi lain dari parent 2, pertahankan urutan valid</li>
          <li>Ulangi untuk menghasilkan offspring kedua</li>
          <li>Dua offspring siap untuk mutasi atau langsung ke generasi berikutnya</li>
        </ol>
      </div>
    </div>
  )
}
