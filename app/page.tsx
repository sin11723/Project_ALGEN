"use client"

import { useState } from "react"
import type { Job, Machine } from "@/lib/cega-types"
import ProblemSetup from "@/components/problem-setup"
import SimulationDashboard from "@/components/simulation-dashboard"

export default function Home() {
  const [setupData, setSetupData] = useState<{
    jobs: Job[]
    machines: Machine[]
    populationSize: number
  } | null>(null)

  const handleStart = (jobs: Job[], machines: Machine[], populationSize: number) => {
    setSetupData({ jobs, machines, populationSize })
  }

  const handleReset = () => {
    setSetupData(null)
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      {!setupData ? (
        <ProblemSetup onStart={handleStart} />
      ) : (
        <SimulationDashboard
          jobs={setupData.jobs}
          machines={setupData.machines}
          initialPopulationSize={setupData.populationSize}
          onReset={handleReset}
        />
      )}
    </main>
  )
}
