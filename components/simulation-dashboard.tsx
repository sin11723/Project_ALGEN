"use client"

import { useState, useEffect } from "react"
import { CEGAEngine } from "@/lib/cega-engine"
import type { Job, Machine } from "@/lib/cega-types"
import PopulationDisplay from "./population-display"
import GanttChartDisplay from "./gantt-chart-display"
import ProcessVisualizerTabs from "./process-visualizer-tabs"
import ControlPanel from "./control-panel"
import ConvergenceDashboard from "./convergence-dashboard"

interface SimulationDashboardProps {
  jobs: Job[]
  machines: Machine[]
  initialPopulationSize: number
  onReset: () => void
}

export default function SimulationDashboard({
  jobs,
  machines,
  initialPopulationSize,
  onReset,
}: SimulationDashboardProps) {
  const [engine, setEngine] = useState<CEGAEngine | null>(null)
  const [generation, setGeneration] = useState(0)
  const [isRunning, setIsRunning] = useState(false)
  const [speed, setSpeed] = useState(1000)
  const [activeTab, setActiveTab] = useState<"selection" | "crossover" | "mutation">("selection")

  useEffect(() => {
    const newEngine = new CEGAEngine(jobs, machines, initialPopulationSize)
    setEngine(newEngine)
  }, [jobs, machines, initialPopulationSize])

  const handleStep = () => {
    if (!engine || engine.hasConverged()) return
    engine.nextGeneration()
    setGeneration(engine.getGeneration())
  }

  const handleAutoRun = () => {
    setIsRunning(true)
  }

  const handleStop = () => {
    setIsRunning(false)
  }

  useEffect(() => {
    if (!isRunning || !engine || engine.hasConverged()) return

    const interval = setInterval(() => {
      engine.nextGeneration()
      setGeneration(engine.getGeneration())

      if (engine.hasConverged()) {
        setIsRunning(false)
      }
    }, speed)

    return () => clearInterval(interval)
  }, [isRunning, engine, speed])

  if (!engine) return <div className="text-slate-400">Initializing...</div>

  const bestSolution = engine.getBestSolution()
  const population = engine.getPopulation()
  const stats = engine.getStats()
  const hasConverged = engine.hasConverged()

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent mb-1">
              CEGA Flow Shop Scheduler
            </h1>
            <p className="text-slate-400">
              Generation {generation} {hasConverged && "(Converged)"}
            </p>
          </div>
          <button
            onClick={onReset}
            className="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-slate-200 rounded-lg transition-colors"
          >
            Reset
          </button>
        </div>

        {/* Main Grid */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          {/* Left: Population & Controls */}
          <div className="xl:col-span-2 space-y-6">
            <PopulationDisplay population={population} />
            <ControlPanel
              generation={generation}
              isRunning={isRunning}
              speed={speed}
              hasConverged={hasConverged}
              onStep={handleStep}
              onAutoRun={handleAutoRun}
              onStop={handleStop}
              onSpeedChange={setSpeed}
            />
          </div>

          {/* Right: Gantt Chart & Best Solution */}
          <div className="space-y-6">
            {bestSolution && (
              <GanttChartDisplay
                jobSequence={bestSolution.jobSequence}
                engine={engine}
                makespan={bestSolution.makespan}
              />
            )}
          </div>
        </div>

        {/* Process Visualizers */}
        <ProcessVisualizerTabs activeTab={activeTab} onTabChange={setActiveTab} engine={engine} />

        {/* Statistics Dashboard */}
        <ConvergenceDashboard stats={stats} />
      </div>
    </div>
  )
}
