"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import DataInputModal from "@/components/data-input-modal" // Import the DataInputModal component
import type { Job, Machine } from "@/lib/cega-types"

interface ProblemSetupProps {
  onStart: (jobs: Job[], machines: Machine[], populationSize: number) => void
}

export default function ProblemSetup({ onStart }: ProblemSetupProps) {
  const [usePreset, setUsePreset] = useState(true)
  const [populationSize, setPopulationSize] = useState(6)
  const [showDataInput, setShowDataInput] = useState(false)

  // Preset data from the journal
  const presetJobs: Job[] = [
    {
      id: "1",
      name: "Job 1",
      processingTimes: [18.97, 25.03, 24.96],
    },
    {
      id: "2",
      name: "Job 2",
      processingTimes: [20.22, 27.45, 18.52],
    },
    {
      id: "3",
      name: "Job 3",
      processingTimes: [25.0, 19.5, 22.08],
    },
    {
      id: "4",
      name: "Job 4",
      processingTimes: [22.5, 23.75, 20.0],
    },
  ]

  const presetMachines: Machine[] = [
    { id: "M1", name: "Machine 1" },
    { id: "M2", name: "Machine 2" },
    { id: "M3", name: "Machine 3" },
  ]

  const handleStart = (
    jobs: Job[] = presetJobs,
    machines: Machine[] = presetMachines,
    popSize: number = populationSize,
  ) => {
    onStart(jobs, machines, popSize)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center p-4">
      <Card className="w-full max-w-md bg-slate-800 border-slate-700 text-slate-50">
        <div className="p-8">
          <h1 className="text-4xl font-bold mb-2 text-center bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">
            CEGA Scheduler
          </h1>
          <p className="text-center text-slate-400 mb-8">Flow Shop Scheduling Optimization</p>

          <div className="space-y-6">
            {/* Info Box */}
            <div className="bg-slate-700/50 border border-slate-600 rounded-lg p-4">
              <h3 className="font-semibold text-slate-200 mb-2">Dataset</h3>
              <p className="text-sm text-slate-400 mb-2">Preset: 4 Jobs × 3 Machines (from journal)</p>
              <div className="text-xs text-slate-500 space-y-1">
                <p>Jobs: J1, J2, J3, J4</p>
                <p>Machines: M1, M2, M3</p>
              </div>
            </div>

            {/* Population Size */}
            <div>
              <label className="block text-sm font-semibold text-slate-300 mb-3">
                Population Size: {populationSize}
              </label>
              <div className="flex gap-2">
                {[6, 10, 20].map((size) => (
                  <button
                    key={size}
                    onClick={() => setPopulationSize(size)}
                    className={`flex-1 py-2 px-3 rounded-lg text-sm font-medium transition-all ${
                      populationSize === size
                        ? "bg-blue-500 text-white"
                        : "bg-slate-700 text-slate-300 hover:bg-slate-600"
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>

            {/* CEGA Parameters Info */}
            <div className="bg-slate-700/50 border border-slate-600 rounded-lg p-4">
              <h3 className="font-semibold text-slate-200 mb-2 text-sm">Algorithm Parameters</h3>
              <div className="text-xs text-slate-400 space-y-1">
                <p>ρ (rho): 0.01 - Elite sample ratio</p>
                <p>α (alpha): 0.6 - Smoothing coefficient</p>
                <p>β (beta): 0.0000001 - Convergence threshold</p>
              </div>
            </div>

            {/* Start Button */}
            <div className="space-y-3">
              <Button
                onClick={() => handleStart()}
                className="w-full bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 text-white font-semibold py-6 text-lg rounded-lg"
              >
                Use Preset Data
              </Button>
              <Button
                onClick={() => setShowDataInput(true)}
                className="w-full bg-slate-700 hover:bg-slate-600 text-slate-200 font-semibold py-6 text-lg rounded-lg"
              >
                Input Custom Data
              </Button>
            </div>
          </div>
        </div>
      </Card>

      {/* Data Input Modal */}
      {showDataInput && (
        <DataInputModal
          onDataSubmit={(jobs, machines, popSize) => {
            handleStart(jobs, machines, popSize)
            setShowDataInput(false)
          }}
          onCancel={() => setShowDataInput(false)}
        />
      )}
    </div>
  )
}
