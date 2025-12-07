"use client"

import type { CEGAEngine } from "@/lib/cega-engine"

interface MutationVisualizerProps {
  engine: CEGAEngine
}

const mutationColors = {
  flip: "bg-blue-600",
  swap: "bg-purple-600",
  slide: "bg-pink-600",
}

const mutationNames = {
  flip: "Flip Mutation",
  swap: "Swap Mutation",
  slide: "Slide Mutation",
}

export default function MutationVisualizer({ engine }: MutationVisualizerProps) {
  const mutation = engine.getLastMutation()

  if (!mutation) {
    return (
      <div className="text-slate-400 text-center py-8">Run at least one generation to see mutation visualization</div>
    )
  }

  const { mutatedIndividual, mutationType, affectedGenes } = mutation
  const [start, end] = affectedGenes

  return (
    <div className="space-y-6">
      {/* Mutation Types Explanation */}
      <div className="bg-red-900/20 border border-red-700 rounded-lg p-4">
        <h4 className="font-bold text-red-300 mb-2">3 Tipe Mutasi CEGA</h4>
        <p className="text-sm text-red-200 mb-3">Jumlah sampel dimutasi: ⌊Pm × N⌋ = ⌊(Pc/2) × N⌋</p>
        <p className="text-sm text-red-200">
          Tiga mekanisme mutasi digunakan untuk menambah variasi genetik dan menghindari lokal optimal. Setiap tipe
          mengubah urutan pekerjaan dengan cara berbeda.
        </p>
      </div>

      {/* Current Mutation Type */}
      <div
        className={`border-2 rounded-lg p-4 ${
          mutationType === "flip"
            ? "bg-blue-900/30 border-blue-600"
            : mutationType === "swap"
              ? "bg-purple-900/30 border-purple-600"
              : "bg-pink-900/30 border-pink-600"
        }`}
      >
        <div className="flex items-center gap-3 mb-3">
          <div className={`px-3 py-1 rounded text-white font-bold text-sm ${mutationColors[mutationType]}`}>
            {mutationNames[mutationType]}
          </div>
          <span className="text-slate-400 text-sm">
            Posisi: {start} - {end}
          </span>
        </div>

        {mutationType === "flip" && (
          <p className="text-sm text-slate-300">
            Membalik urutan gen dalam range tertentu. Operasi ini mengubah urutan pekerjaan dalam suatu segmen.
          </p>
        )}
        {mutationType === "swap" && (
          <p className="text-sm text-slate-300">
            Menukar posisi dua gen. Dua pekerjaan di posisi berbeda akan bertukar tempat.
          </p>
        )}
        {mutationType === "slide" && (
          <p className="text-sm text-slate-300">
            Menggeser satu gen ke posisi lain. Satu pekerjaan dipindahkan ke posisi baru dalam urutan.
          </p>
        )}
      </div>

      {/* Before & After Comparison */}
      <div className="grid grid-cols-2 gap-4">
        {/* Before */}
        <div className="bg-slate-700/50 border border-slate-600 rounded-lg p-4">
          <div className="text-sm font-semibold text-slate-300 mb-3">Sebelum Mutasi</div>
          <div className="bg-slate-800 rounded p-3">
            <div className="flex flex-wrap gap-2">
              {engine.getPopulation()[0]?.jobSequence.map((job, idx) => (
                <div
                  key={idx}
                  className={`px-3 py-2 rounded font-mono font-bold ${
                    idx >= start && idx <= end ? "bg-slate-500 text-slate-200" : "bg-slate-600 text-slate-100"
                  }`}
                >
                  {job}
                </div>
              )) || <span className="text-slate-400">-</span>}
            </div>
          </div>
        </div>

        {/* After */}
        <div className="bg-slate-700/50 border border-slate-600 rounded-lg p-4">
          <div className="text-sm font-semibold text-slate-300 mb-3">Setelah Mutasi</div>
          <div className="bg-slate-800 rounded p-3">
            <div className="flex flex-wrap gap-2">
              {mutatedIndividual.jobSequence.map((job, idx) => (
                <div
                  key={idx}
                  className={`px-3 py-2 rounded font-mono font-bold ${
                    idx >= start && idx <= end
                      ? `${mutationColors[mutationType]} text-white`
                      : "bg-slate-600 text-slate-100"
                  }`}
                >
                  {job}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Mutation Impact */}
      <div className="bg-slate-700/40 border border-slate-600 rounded-lg p-4">
        <h4 className="text-sm font-bold text-slate-300 mb-3">Dampak Mutasi</h4>
        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-slate-400">Makespan Sebelum:</span>
            <span className="font-mono font-bold text-slate-200">
              {engine.getPopulation()[0]?.makespan.toFixed(2) || "-"}s
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">Makespan Sesudah:</span>
            <span
              className={`font-mono font-bold ${
                mutatedIndividual.makespan < (engine.getPopulation()[0]?.makespan || Number.POSITIVE_INFINITY)
                  ? "text-green-400"
                  : "text-red-400"
              }`}
            >
              {mutatedIndividual.makespan.toFixed(2)}s
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">Perubahan:</span>
            <span
              className={`font-mono font-bold ${
                mutatedIndividual.makespan < (engine.getPopulation()[0]?.makespan || Number.POSITIVE_INFINITY)
                  ? "text-green-400"
                  : "text-red-400"
              }`}
            >
              {(
                (mutatedIndividual.makespan - (engine.getPopulation()[0]?.makespan || 0)) /
                (engine.getPopulation()[0]?.makespan || 1)
              )
                .toFixed(2)
                .replace("-", "−")}
              %
            </span>
          </div>
        </div>
      </div>

      {/* Mutation Types Reference */}
      <div className="grid grid-cols-3 gap-3 text-xs">
        <div className="bg-blue-900/20 border border-blue-700 rounded p-3">
          <div className="font-bold text-blue-300 mb-1">Flip</div>
          <p className="text-blue-200">Balik segmen: [1,2,3,4,5] → [1,4,3,2,5]</p>
        </div>
        <div className="bg-purple-900/20 border border-purple-700 rounded p-3">
          <div className="font-bold text-purple-300 mb-1">Swap</div>
          <p className="text-purple-200">Tukar dua: [1,2,3,4,5] → [1,4,3,2,5]</p>
        </div>
        <div className="bg-pink-900/20 border border-pink-700 rounded p-3">
          <div className="font-bold text-pink-300 mb-1">Slide</div>
          <p className="text-pink-200">Geser: [1,2,3,4,5] → [1,3,2,4,5]</p>
        </div>
      </div>
    </div>
  )
}
