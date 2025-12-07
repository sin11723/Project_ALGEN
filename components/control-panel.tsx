"use client"
import { Card } from "@/components/ui/card"

interface ControlPanelProps {
  generation: number
  isRunning: boolean
  speed: number
  hasConverged: boolean
  onStep: () => void
  onAutoRun: () => void
  onStop: () => void
  onSpeedChange: (speed: number) => void
}

export default function ControlPanel({
  generation,
  isRunning,
  speed,
  hasConverged,
  onStep,
  onAutoRun,
  onStop,
  onSpeedChange,
}: ControlPanelProps) {
  return (
    <Card className="bg-slate-800 border-slate-700 p-6 sticky top-6">
      <h3 className="text-xl font-bold mb-4 text-slate-50">Kontrol Simulasi</h3>

      {/* Generation Display */}
      <div className="mb-6 p-4 bg-gradient-to-r from-blue-600 to-cyan-600 text-white rounded-lg text-center">
        <div className="text-sm opacity-90">Generasi Saat Ini</div>
        <div className="text-5xl font-bold">{generation}</div>
        {hasConverged && (
          <div className="text-sm mt-2 bg-green-500/30 text-green-200 rounded px-2 py-1">✓ Algoritma Konvergen</div>
        )}
      </div>

      {/* Control Buttons */}
      <div className="space-y-2 mb-6">
        <button
          onClick={onStep}
          disabled={isRunning || hasConverged}
          className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <span className="text-lg">⏭️</span>
          Langkah Berikutnya
        </button>

        {!isRunning ? (
          <button
            onClick={onAutoRun}
            disabled={hasConverged}
            className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-green-600 hover:bg-green-700 text-white rounded-lg font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <span className="text-lg">▶️</span>
            Jalankan Otomatis
          </button>
        ) : (
          <button
            onClick={onStop}
            className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-red-600 hover:bg-red-700 text-white rounded-lg font-semibold transition-colors"
          >
            <span className="text-lg">⏸️</span>
            Berhenti
          </button>
        )}
      </div>

      {/* Speed Control */}
      <div className="mb-6">
        <label className="block text-sm font-semibold text-slate-300 mb-3">Kecepatan: {speed}ms/generasi</label>
        <input
          type="range"
          min="100"
          max="2000"
          step="100"
          value={speed}
          onChange={(e) => onSpeedChange(Number(e.target.value))}
          disabled={isRunning}
          className="w-full h-2 bg-slate-700 rounded cursor-pointer accent-cyan-500 disabled:opacity-50"
        />
        <div className="flex justify-between text-xs text-slate-400 mt-2">
          <span>Cepat</span>
          <span>Lambat</span>
        </div>
      </div>

      {/* Status Indicator */}
      <div className="bg-slate-700/50 border border-slate-600 rounded-lg p-3 text-center">
        <div className="text-xs font-semibold text-slate-300 mb-1">Status Simulasi</div>
        <div className="flex items-center justify-center gap-2">
          <div className={`w-3 h-3 rounded-full ${isRunning ? "bg-green-500 animate-pulse" : "bg-slate-500"}`} />
          <span className="text-sm font-medium text-slate-200">
            {isRunning ? "Berjalan" : hasConverged ? "Konvergen" : "Terhenti"}
          </span>
        </div>
      </div>

      {/* CEGA Parameters Display */}
      <div className="mt-6 pt-4 border-t border-slate-600">
        <h4 className="text-xs font-semibold text-slate-400 mb-2 uppercase">Parameter CEGA</h4>
        <div className="text-xs text-slate-400 space-y-1">
          <div className="flex justify-between">
            <span>ρ (Rho):</span>
            <span className="font-mono">0.01</span>
          </div>
          <div className="flex justify-between">
            <span>α (Alpha):</span>
            <span className="font-mono">0.60</span>
          </div>
          <div className="flex justify-between">
            <span>β (Beta):</span>
            <span className="font-mono">1e-7</span>
          </div>
        </div>
      </div>
    </Card>
  )
}
